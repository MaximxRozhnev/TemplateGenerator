import { getToken } from 'next-auth/jwt'
import type { NextRequest } from 'next/server'
import { NextResponse } from 'next/server'
import { PATHS } from './constants/routes.constants'

export async function middleware(req: NextRequest) {
	const { pathname } = req.nextUrl

	// Игнорируем статику и api
	if (
		pathname.startsWith('/_next') ||
		pathname.startsWith('/api') ||
		pathname.includes('.')
	) {
		return NextResponse.next()
	}

	// Получаем JWT токен NextAuth
	const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET })

	// Если пользователь не авторизован и пытается попасть не на страницу авторизации
	if (!token && !pathname.startsWith(PATHS.AUTH.path)) {
		const url = req.nextUrl.clone()
		url.pathname = PATHS.AUTH.path
		return NextResponse.redirect(url)
	}

	// Если пользователь авторизован и пытается попасть на страницу авторизации
	if (token && pathname.startsWith(PATHS.AUTH.path)) {
		const url = req.nextUrl.clone()
		url.pathname = PATHS.HOME.path
		return NextResponse.redirect(url)
	}

	return NextResponse.next()
}
