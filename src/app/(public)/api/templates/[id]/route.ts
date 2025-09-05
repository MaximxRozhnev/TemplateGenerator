import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { NextRequest, NextResponse } from 'next/server'
import { promises } from 'node:fs'
import path from 'node:path'

// Получение шаблона по ID
export async function GET(
	req: NextRequest,
	context: { params: { id: string } }
) {
	const id = parseInt(context.params.id)
	if (isNaN(id))
		return NextResponse.json({ error: 'Invalid template ID' }, { status: 400 })

	const template = await prisma.template.findUnique({
		where: { id },
		include: { variables: true },
	})

	if (!template)
		return NextResponse.json({ error: 'Template not found' }, { status: 404 })

	return NextResponse.json(template)
}

// Удаление шаблона
export async function DELETE(
	req: NextRequest,
	context: { params: { id: string } }
) {
	const id = parseInt(context.params.id)
	if (isNaN(id))
		return NextResponse.json({ error: 'Invalid template ID' }, { status: 400 })

	try {
		const session = await getServerSession(authOptions)
		if (!session?.user)
			return NextResponse.json({ error: 'Не авторизован' }, { status: 401 })

		const template = await prisma.template.findUnique({
			where: { id: id },
			include: { variables: true },
		})

		if (!template)
			return NextResponse.json({ error: 'Template not found' }, { status: 404 })

		// Удаляем из базы
		await prisma.template.delete({ where: { id: id } })

		const templateDir = path.join(
			process.cwd(),
			'public',
			'templates',
			id.toString()
		)
		await promises.rm(templateDir, { recursive: true, force: true })

		return NextResponse.json({ message: 'Шаблон удалён' })

		// return NextResponse.json({ message: `${id} получен!` }, { status: 200 })
	} catch {
		return NextResponse.json({ error: 'Ошибка сервера' }, { status: 500 })
	}
}
