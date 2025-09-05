'use client'
import { useSession } from 'next-auth/react'
import { Heading } from '../Heading'

export default function SessionData() {
	const { data: session, status } = useSession()

	if (status === 'loading') return <p>Загрузка...</p>
	if (!session) return null

	return (
		<>
			<Heading className='text-blue-600 text-base sm:text-lg text-center'>
				{session.user.name}
			</Heading>
			<span className='bg-gray-200 text-gray-800 px-2 py-1 rounded-full text-sm sm:text-lg text-center'>
				{session.user.roleDesc}
			</span>
		</>
	)
}
