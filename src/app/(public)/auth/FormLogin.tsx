'use client'

import InputField from '@/app/components/InputField'
import { useNotification } from '@/app/components/providers/NotificationProvider'
import { AUTH_ERRORS } from '@/constants/errors-auth.constants'
import { PATHS } from '@/constants/routes.constants'
import { signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

export default function FormLogin() {
	const [email, setEmail] = useState('')
	const [password, setPassword] = useState('')
	const [error, setError] = useState('')
	const [loading, setLoading] = useState(false)
	const router = useRouter()
	const { notify } = useNotification()

	// Авто-скрытие ошибки через 5 секунд
	useEffect(() => {
		if (!error) return
		const timer = setTimeout(() => setError(''), 5000)
		return () => clearTimeout(timer)
	}, [error])

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault()
		setError('')
		setLoading(true)

		const res = await signIn('credentials', {
			redirect: false,
			email,
			password,
		})

		if (res?.error) {
			setError(AUTH_ERRORS[res.error] || AUTH_ERRORS.default)
			setLoading(false)
			return
		}

		setLoading(false)
		router.push(PATHS.HOME.path)
		notify('Вы успешно вошли!', 'success')
	}

	return (
		<form onSubmit={handleSubmit} className='flex flex-col space-y-4 mt-4'>
			<InputField
				type='email'
				placeholder='Email'
				value={email}
				onChange={e => setEmail(e.target.value)}
			/>
			<InputField
				type='password'
				placeholder='Пароль'
				value={password}
				onChange={e => setPassword(e.target.value)}
			/>
			{error && <p className='text-red-500 text-sm'>{error}</p>}
			<button
				type='submit'
				className='bg-blue-500 text-white py-2 rounded hover:bg-blue-600 disabled:opacity-50'
				disabled={loading}
			>
				{loading ? 'Загрузка...' : 'Войти'}
			</button>
		</form>
	)
}
