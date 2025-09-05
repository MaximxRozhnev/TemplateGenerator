'use client'
import { PATHS } from '@/constants/routes.constants'
import { usePathname } from 'next/navigation'
import Header from './Header'

export default function HeaderWrapper() {
	const pathname = usePathname()

	// не показываем Header авторизации
	if (pathname.startsWith(PATHS.AUTH.path)) return null
	if (pathname.startsWith(PATHS.EDITOR.path)) return null

	return <Header />
}
