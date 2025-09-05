'use client'
import { PATHS } from '@/constants/routes.constants'
import { User2 } from 'lucide-react'
import { signOut, useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { useNotification } from '../providers/NotificationProvider'
import SessionData from './UserData'

export function Profile() {
	const { data: session, status } = useSession()
	const { notify } = useNotification()
	const router = useRouter()
	const [open, setOpen] = useState(false)
	const ref = useRef<HTMLDivElement>(null)

	const handleLogout = async () => {
		await signOut({ redirect: false })
		notify('Вы успешно вышли!', 'info')
		router.push(PATHS.AUTH.path)
		setOpen(false)
	}

	// Закрытие dropdown при клике вне меню
	useEffect(() => {
		const handleClickOutside = (event: MouseEvent) => {
			if (ref.current && !ref.current.contains(event.target as Node)) {
				setOpen(false)
			}
		}
		document.addEventListener('mousedown', handleClickOutside)
		return () => document.removeEventListener('mousedown', handleClickOutside)
	}, [])

	// Круг профиля всегда рендерится
	const avatarContent =
		status === 'authenticated' && session?.user?.name ? (
			session.user.name[0]
		) : (
			<User2 size={20} />
		) // заглушка

	return (
		<div ref={ref} className='relative inline-block'>
			<button
				onClick={() => setOpen(!open)}
				className='w-12 h-12 rounded-full bg-blue-500 flex items-center justify-center text-white hover:bg-blue-600 transition-colors duration-300 text-xl'
			>
				{avatarContent}
			</button>

			{/* Dropdown появляется только если есть сессия */}
			{open && status === 'authenticated' && session && (
				<div className='absolute right-0 mt-2 w-52 bg-white border border-gray-200 rounded shadow-lg p-4 flex flex-col space-y-2 z-50'>
					<SessionData />
					<button
						onClick={handleLogout}
						className='mt-2 bg-red-500 text-white py-1 rounded hover:bg-red-600 transition-colors'
					>
						Выйти
					</button>
				</div>
			)}
		</div>
	)
}
