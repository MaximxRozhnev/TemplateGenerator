import fontkit from '@pdf-lib/fontkit' // npm i @pdf-lib/fontkit
import fs from 'fs'
import { NextResponse } from 'next/server'
import fetch from 'node-fetch'
import path from 'path'
import { PDFDocument, rgb } from 'pdf-lib'

const FONT_NAME = 'Roboto.ttf'
const FONT_DIR = path.join(process.cwd(), 'public', 'fonts')
const FONT_PATH = path.join(FONT_DIR, FONT_NAME)
const FONT_URL =
	'https://github.com/google/fonts/raw/refs/heads/main/ofl/roboto/Roboto%5Bwdth,wght%5D.ttf' // raw link

export async function GET() {
	try {
		// проверка и скачивание шрифта
		if (!fs.existsSync(FONT_PATH)) {
			if (!fs.existsSync(FONT_DIR)) fs.mkdirSync(FONT_DIR, { recursive: true })

			const res = await fetch(FONT_URL)
			if (!res.ok) throw new Error('Не удалось скачать шрифт')
			const arrayBuffer = await res.arrayBuffer()
			fs.writeFileSync(FONT_PATH, Buffer.from(arrayBuffer))
			console.log('Шрифт скачан и сохранён')
		}

		const imagePath = path.join(
			process.cwd(),
			'public',
			'templates',
			'1',
			'background.jpg'
		)
		const imageBuffer = fs.readFileSync(imagePath)
		const fontBytes = fs.readFileSync(FONT_PATH)

		const pdfDoc = await PDFDocument.create()

		// ⚠️ обязательно регистрируем fontkit
		pdfDoc.registerFontkit(fontkit)

		const page = pdfDoc.addPage()

		const jpgImage = await pdfDoc.embedJpg(imageBuffer)
		const { width, height } = jpgImage.scale(1)
		page.setSize(width, height)
		page.drawImage(jpgImage, { x: 0, y: 0, width, height })

		// встраиваем шрифт
		const customFont = await pdfDoc.embedFont(fontBytes)
		page.drawText('Привет мир!', {
			x: 50,
			y: height - 100,
			size: 24,
			font: customFont,
			color: rgb(1, 0, 0),
		})

		const pdfBytes = await pdfDoc.save()
		return new NextResponse(Buffer.from(pdfBytes), {
			status: 200,
			headers: {
				'Content-Type': 'application/pdf',
				'Content-Disposition': 'attachment; filename="template.pdf"',
			},
		})
	} catch (err) {
		console.error(err)
		return new NextResponse(JSON.stringify({ error: (err as Error).message }), {
			status: 500,
		})
	}
}
