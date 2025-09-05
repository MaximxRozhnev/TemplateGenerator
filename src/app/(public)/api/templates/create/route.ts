// app/api/templates/create/route.ts
import { authOptions } from '@/lib/auth' // твои настройки аутентификации
import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth' // если используешь next-auth
import { NextResponse } from 'next/server'

export async function POST(req: Request) {
	try {
		// Получаем текущего пользователя
		const session = await getServerSession(authOptions)
		if (!session?.user?.id) {
			return NextResponse.json({ error: 'Не авторизован' }, { status: 401 })
		}

		const body = await req.json()
		const { name, description, background } = body

		if (!name) {
			return NextResponse.json(
				{ error: 'Имя шаблона обязательно' },
				{ status: 400 }
			)
		}

		const newTemplate = await prisma.template.create({
			data: {
				name,
				description: description || null,
				background: background || '',
				userId: Number(session.user.id),
				variables: {
					create: [], // пока создаём пустой массив переменных
				},
			},
		})

		return NextResponse.json({ id: newTemplate.id })
	} catch (error) {
		console.error(error)
		return NextResponse.json(
			{ error: 'Ошибка при создании шаблона' },
			{ status: 500 }
		)
	}
}
