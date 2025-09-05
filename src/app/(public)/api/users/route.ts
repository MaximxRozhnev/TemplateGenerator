import { prisma } from '@/lib/prisma'
import bcrypt from 'bcrypt'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(req: NextRequest) {
	try {
		const body = await req.json()
		const { name, email, password } = body

		if (!name || !email || !password) {
			return NextResponse.json(
				{ error: 'Все поля обязательны' },
				{ status: 400 }
			)
		}

		// проверяем, существует ли уже пользователь
		const existing = await prisma.user.findUnique({ where: { email } })
		if (existing) {
			return NextResponse.json(
				{ error: 'Пользователь уже существует' },
				{ status: 400 }
			)
		}

		// хешируем пароль
		const hashedPassword = await bcrypt.hash(password, 10)

		// создаем пользователя (по умолчанию roleId = 2, например User)
		await prisma.user.create({
			data: {
				name,
				email,
				password: hashedPassword,
				roleId: 2,
			},
		})

		return NextResponse.json({ message: 'Пользователь создан' })
	} catch (err) {
		console.error(err)
		return NextResponse.json({ error: 'Ошибка сервера' }, { status: 500 })
	}
}
