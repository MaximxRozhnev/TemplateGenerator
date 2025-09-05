// src/app/api/templates/create/[id]/route.ts
import { prisma } from '@/lib/prisma'
import { TextElement } from '@/types/text-element'
import fontkit from '@pdf-lib/fontkit'
import fs from 'fs'
import { NextRequest, NextResponse } from 'next/server'
import fetch from 'node-fetch'
import path from 'path'
import { PDFDocument, PDFFont, rgb } from 'pdf-lib'

const FONT_NAME = 'Roboto.ttf'
const FONT_DIR = path.join(process.cwd(), 'public', 'fonts')
const FONT_PATH = path.join(FONT_DIR, FONT_NAME)
const FONT_URL =
	'https://github.com/google/fonts/raw/refs/heads/main/ofl/roboto/Roboto%5Bwdth,wght%5D.ttf'

// helper для скачивания шрифта
async function getFontPath(
	fontFamily: string,
	weight: string = '400',
	style: 'normal' | 'italic' = 'normal'
) {
	const safeName = fontFamily.trim().replace(/\s+/g, '_')
	const fontFileName = `${safeName}-${weight}${
		style === 'italic' ? 'i' : ''
	}.ttf`
	const fontPath = path.join(FONT_DIR, fontFileName)

	// Если шрифт уже есть
	if (fs.existsSync(fontPath)) return fontPath

	// Создаём директорию если нет
	if (!fs.existsSync(FONT_DIR)) fs.mkdirSync(FONT_DIR, { recursive: true })

	try {
		const googleName = fontFamily.trim().replace(/\s+/g, '+')
		const styleParam = style === 'italic' ? 'ital,wght@1,' : 'wght@'
		const cssRes = await fetch(
			`https://fonts.googleapis.com/css2?family=${googleName}:${styleParam}${weight}&display=swap`
		)
		if (!cssRes.ok) throw new Error('Google Fonts CSS не доступен')

		const cssText = await cssRes.text()
		const matches = [
			...cssText.matchAll(/https:\/\/fonts\.gstatic\.com\/[^)]+\.ttf/g),
		]
		if (matches.length === 0) throw new Error('TTF не найден')

		// Берём первый TTF (можно потом выбрать конкретный, если нужно)
		const ttfUrl = matches[0][0]
		const fontRes = await fetch(ttfUrl)
		if (!fontRes.ok) throw new Error('Не удалось скачать TTF')

		const arrayBuffer = await fontRes.arrayBuffer()
		fs.writeFileSync(fontPath, Buffer.from(arrayBuffer))
		return fontPath
	} catch (err) {
		console.warn(
			`Не удалось скачать шрифт "${fontFamily}" (${weight}, ${style}), используем Roboto`,
			err
		)
		const robotoPath = path.join(FONT_DIR, 'Roboto.ttf')
		if (!fs.existsSync(robotoPath)) {
			const res = await fetch(FONT_URL)
			if (!res.ok) throw new Error('Не удалось скачать Roboto')
			const buf = Buffer.from(await res.arrayBuffer())
			fs.writeFileSync(robotoPath, buf)
		}
		return robotoPath
	}
}

// helper для замены переменных
function replaceVariables(
	content: string,
	variables: { name: string; default?: string }[],
	queryParams: Record<string, string>
) {
	return content.replace(/\{\{([\p{L}\p{N}_]+)\}\}/gu, (_, varName) => {
		const paramValue = queryParams[varName]
		const variable = variables.find(v => v.name === varName)

		if (paramValue !== undefined) return paramValue
		if (variable?.default != null) return variable.default

		throw new Error(`Значение переменной "${varName}" не передано`)
	})
}

async function drawTextBlock(
	page: any,
	block: TextElement,
	font: PDFFont,
	pageHeight: number
) {
	const {
		content,
		x,
		y,
		width,
		fontSize,
		color = '#000000',
		lineHeight = 1.2,
		letterSpacing = 0,
		textAlign = 'left',
		fontFamily = 'Roboto',
		fontWeight = 'normal',
		fontStyle = 'normal',
		textStrokeWidth = 0,
		textStrokeColor,
		textShadow,
	} = block

	const [r, g, b] = color
		.replace('#', '')
		.match(/.{2}/g)!
		.map((h: string) => parseInt(h, 16) / 255)

	let line = ''
	let yElement = pageHeight - y - fontSize

	const drawLine = (lineText: string, yPos: number) => {
		let offsetX = x

		// вычисляем ширину строки для выравнивания
		const lineWidth =
			lineText
				.split('')
				.reduce(
					(acc, char) => acc + font.widthOfTextAtSize(char, fontSize),
					0
				) +
			(lineText.length - 1) * letterSpacing

		if (textAlign === 'center') offsetX = x + (width - lineWidth) / 2
		if (textAlign === 'right') offsetX = x + (width - lineWidth)

		for (let i = 0; i < lineText.length; i++) {
			const char = lineText[i]
			page.drawText(char, {
				x: offsetX,
				y: yPos,
				size: fontSize,
				font,
				color: rgb(r, g, b),
			})
			// сдвигаем на ширину символа + letterSpacing
			offsetX += font.widthOfTextAtSize(char, fontSize) + letterSpacing
		}
	}

	for (let i = 0; i < content.length; i++) {
		const char = content[i]
		const testLine = line + char
		const testWidth =
			font.widthOfTextAtSize(testLine, fontSize) +
			(testLine.length - 1) * letterSpacing

		if (testWidth > width && line) {
			drawLine(line, yElement)
			yElement -= fontSize * lineHeight
			line = char // начинаем новую строку с текущего символа
		} else {
			line = testLine
		}
	}

	if (line) drawLine(line, yElement)
}

// Получение шаблона по ID
export async function GET(
	req: NextRequest,
	context: { params: Promise<{ id: string }> }
) {
	const { id } = await context.params

	try {
		const templateId = parseInt(id)
		if (isNaN(templateId))
			return NextResponse.json(
				{ error: 'Invalid template id' },
				{ status: 400 }
			)

		const template = await prisma.template.findUnique({
			where: { id: templateId },
			include: { variables: true }, // добавляем связанные переменные
		})

		if (!template)
			return NextResponse.json({ error: 'Template not found' }, { status: 404 })

		// Создаём PDF документ
		const pdfDoc = await PDFDocument.create()
		pdfDoc.registerFontkit(fontkit)
		const page = pdfDoc.addPage()

		// Скачиваем или берём нужный шрифт
		const customFontPath = await getFontPath('Roboto') // можно позже подставлять block.fontFamily
		const fontBytes = fs.readFileSync(customFontPath)
		const customFont = await pdfDoc.embedFont(fontBytes)

		// Эмбедим фон
		const imagePath = path.join(
			process.cwd(),
			'public',
			'templates',
			template.id.toString(),
			template.background
		)
		if (!fs.existsSync(imagePath))
			return NextResponse.json(
				{ error: 'Background image not found' },
				{ status: 404 }
			)

		const imageBuffer = fs.readFileSync(imagePath)
		let image
		if (template.background.toLowerCase().endsWith('.png')) {
			image = await pdfDoc.embedPng(imageBuffer)
		} else {
			image = await pdfDoc.embedJpg(imageBuffer)
		}

		const { width, height } = image.scale(1)
		page.setSize(width, height)
		page.drawImage(image, { x: 0, y: 0, width, height })

		// Парсим htmlCode как массив TextBlock
		let textBlocks: TextElement[] = []

		if (typeof template.htmlCode === 'string')
			textBlocks = JSON.parse(template.htmlCode) as TextElement[]
		else if (Array.isArray(template.htmlCode))
			textBlocks = template.htmlCode as unknown as TextElement[]

		// получаем query-параметры
		const url = new URL(req.url)
		const queryParams: Record<string, string> = {}
		url.searchParams.forEach((value, key) => {
			queryParams[key] = value
		})

		// если переменные лежат в template.variables (JSON в БД)
		let templateVariables: { name: string; default?: string }[] = []
		try {
			if (typeof template.variables === 'string') {
				templateVariables = JSON.parse(template.variables)
			} else if (Array.isArray(template.variables)) {
				templateVariables = template.variables as any
			}
		} catch (e) {
			console.warn('Не удалось распарсить variables', e)
		}

		// рендерим блоки текста
		const fontCache: Record<string, PDFFont> = {}

		for (const block of textBlocks) {
			const contentWithValues = replaceVariables(
				block.content,
				templateVariables,
				queryParams
			)

			const scaledBlock = {
				...block,
				content: contentWithValues,
				x: block.x * (template.scaleX || 1),
				y: block.y * (template.scaleY || 1),
				width: block.width * (template.scaleX || 1),
				fontSize: block.fontSize * (template.scaleY || 1),
				lineHeight: block.lineHeight * (template.scaleY || 1),
				letterSpacing: block.letterSpacing * (template.scaleX || 1),
			}

			// подгружаем шрифт, кешируем чтобы не делать embedFont повторно
			const fontFamily = block.fontFamily || 'Roboto'
			const fontWeight = block.fontWeight === 'normal' ? '400' : '700'
			const fontItalic: 'normal' | 'italic' =
				block.fontStyle === 'italic' ? 'italic' : 'normal'

			let pdfFont = fontCache[fontFamily]
			if (!pdfFont) {
				const fontPath = await getFontPath(fontFamily, fontWeight, fontItalic)
				const fontBytes = fs.readFileSync(fontPath)
				pdfFont = await pdfDoc.embedFont(fontBytes)
				fontCache[fontFamily] = pdfFont
			}

			await drawTextBlock(page, scaledBlock, pdfFont, height)
		}

		const pdfBytes = await pdfDoc.save()

		return new NextResponse(Buffer.from(pdfBytes), {
			status: 200,
			headers: {
				'Content-Type': 'application/pdf',
				'Content-Disposition': `attachment; filename="template_${template.id}.pdf"`,
			},
		})
	} catch (err) {
		console.error(err)
		return NextResponse.json({ error: (err as Error).message }, { status: 500 })
	}
}
