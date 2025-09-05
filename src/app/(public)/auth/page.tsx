'use client'

import { Heading } from '@/app/components/Heading'
import { PATHS } from '@/constants/routes.constants'
import Head from 'next/head'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import FormLogin from './FormLogin'
import FormReg from './FormReg'

export default function Auth() {
	const [isLogin, setLogin] = useState(true)
	const router = useRouter()

	// Проверка авторизации при монтировании
	useEffect(() => {
		const token = localStorage.getItem('token')
		if (token) {
			router.push(PATHS.HOME.path) // если уже авторизован → на главную
		}
	}, [router])

	return (
		<>
			<Head>
				<title>Редактор шаблона</title>
			</Head>
			<div className='flex justify-center items-center min-h-screen'>
				<div className='w-full max-w-md bg-neutral-50 p-8 rounded shadow-md'>
					<Heading> {isLogin ? 'Авторизация' : 'Регистрация'} </Heading>

					{isLogin ? (
						<FormLogin />
					) : (
						<FormReg isLogin={isLogin} setLogin={setLogin} />
					)}

					<button
						type='button'
						onClick={() => setLogin(prev => !prev)}
						className='mt-4 block mx-auto text-sm text-blue-500 hover:underline'
					>
						{isLogin ? 'Перейти к регистрации' : 'Перейти к авторизации'}
					</button>
				</div>
			</div>
		</>
	)
}
