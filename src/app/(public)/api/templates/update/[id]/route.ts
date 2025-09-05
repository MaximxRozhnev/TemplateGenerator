// src/app/api/templates/update/[id]/route.ts
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import fs from 'fs'
import { getServerSession } from 'next-auth'
import { NextResponse } from 'next/server'
import path from 'path'

export const config = {
	api: {
		bodyParser: false, // отключаем встроенный парсер Next.js
	},
}
export async function PUT(req: Request, context: { params: { id: string } }) {
	try {
		const { id } = await context.params
		const templateId = parseInt(id)
		if (isNaN(templateId)) {
			return NextResponse.json(
				{ error: 'Неверный ID шаблона', ok: false },
				{ status: 400 }
			)
		}

		const session = await getServerSession(authOptions)
		if (!session?.user) {
			return NextResponse.json(
				{ error: 'Не авторизован', ok: false },
				{ status: 401 }
			)
		}

		const formData = await req.formData()
		const textsJSON = formData.get('texts')?.toString() || '[]'
		const variablesJSON = formData.get('variables')?.toString() || '[]'
		const name = formData.get('name')?.toString() || 'Новый шаблон'
		const scaleX = parseFloat(formData.get('scaleX')?.toString() || '1')
		const scaleY = parseFloat(formData.get('scaleY')?.toString() || '1')

		const description =
			formData.get('description')?.toString() || 'Новое описание'

		let texts, variables
		try {
			texts = JSON.parse(textsJSON)
			variables = JSON.parse(variablesJSON)
		} catch (e) {
			return NextResponse.json(
				{ error: 'Неверный формат JSON', ok: false },
				{ status: 400 }
			)
		}

		const backgroundFile = formData.get('background') as File | null
		let backgroundFileName: string | null = null

		if (backgroundFile) {
			const dataUrl = backgroundFile.toString()
			const matches = dataUrl.match(/^data:(.+);base64,(.*)$/)
			if (matches) {
				const buffer = Buffer.from(matches[2], 'base64')
				const ext = matches[1].split('/')[1] || 'png'
				const templateDir = path.join(
					process.cwd(),
					'public',
					'templates',
					templateId.toString()
				)
				if (!fs.existsSync(templateDir))
					fs.mkdirSync(templateDir, { recursive: true })
				const filePath = path.join(templateDir, `background.${ext}`)
				fs.writeFileSync(filePath, buffer)
				backgroundFileName = `background.${ext}`
			}
		}

		await prisma.template.update({
			where: { id: templateId },
			data: {
				name: name,
				description: description,
				htmlCode: texts,
				background: backgroundFileName || undefined,
				scaleX: scaleX,
				scaleY: scaleY,
				variables: {
					deleteMany: {},
					create: variables.map((v: any) => ({
						name: v.name,
						default: v.default || null,
					})),
				},
			},
		})

		return NextResponse.json({ message: 'Шаблон обновлён', ok: true })
	} catch (e: any) {
		console.error('PUT /api/templates/update/[id] error:', e)
		return NextResponse.json(
			{ error: e.message || 'Ошибка сервера', ok: false },
			{ status: 500 }
		)
	}
}
