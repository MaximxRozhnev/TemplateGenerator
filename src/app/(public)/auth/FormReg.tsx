'use client'

import InputField from '@/app/components/InputField'
import { useNotification } from '@/app/components/providers/NotificationProvider'
import { PATHS } from '@/constants/routes.constants'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

interface AuthPageProps {
	isLogin: boolean
	setLogin: (val: boolean) => void
}

export default function FormReg({ isLogin, setLogin }: AuthPageProps) {
	const [name, setName] = useState('')
	const [email, setEmail] = useState('')
	const [password, setPassword] = useState('')
	const [error, setError] = useState('')
	const [loading, setLoading] = useState(false)
	const router = useRouter()
	const { notify } = useNotification()

	useEffect(() => {
		if (!error) return
		const timer = setTimeout(() => setError(''), 5000)
		return () => clearTimeout(timer)
	}, [error])

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault()
		setError('')
		setLoading(true)

		try {
			const res = await fetch('/api/users/', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ name, email, password }),
			})

			const data = await res.json()

			if (!res.ok) {
				setError(data.error || 'Ошибка')
				setLoading(false)
				return
			}

			setLoading(false)
			router.push(PATHS.AUTH.path) // после регистрации отправляем на логин
			setLogin(true)
			notify('Вы успешно зарегистрировались!', 'success')
		} catch {
			setError('Ошибка сервера')
			setLoading(false)
		}
	}

	return (
		<form className='flex flex-col space-y-4 mt-4' onSubmit={handleSubmit}>
			<InputField
				type='text'
				placeholder='Имя'
				value={name}
				onChange={e => setName(e.target.value)}
				error={error && !name ? 'Введите имя' : ''}
				required
			/>
			<InputField
				type='email'
				placeholder='Email'
				value={email}
				onChange={e => setEmail(e.target.value)}
				error={error && !email ? 'Введите email' : ''}
				required
			/>
			<InputField
				type='password'
				placeholder='Пароль'
				value={password}
				onChange={e => setPassword(e.target.value)}
				error={error && !password ? 'Введите пароль' : ''}
				required
			/>
			{error && <p className='text-red-500 text-sm'>{error}</p>}
			<button
				type='submit'
				className='bg-blue-500 text-white py-2 rounded hover:bg-blue-600 disabled:opacity-50'
				disabled={loading}
			>
				{loading ? 'Загрузка...' : 'Зарегистрироваться'}
			</button>
		</form>
	)
}
