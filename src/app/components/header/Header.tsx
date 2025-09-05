'use client'
import { SessionProvider } from 'next-auth/react'
import Logo from './Logo'
import { Profile } from './Profile'
import SearchTemplate from './SearchTemplate'

export default function Header() {
	return (
		<SessionProvider>
			<header className='bg-white text-gray-900 p-4 flex items-center mx-[15%] justify-between'>
				{/* Логотип */}
				<Logo />
				{/* Панель поиска шаблонов */}
				<SearchTemplate />
				{/* Профиль */}
				<Profile />
			</header>
		</SessionProvider>
	)
}
