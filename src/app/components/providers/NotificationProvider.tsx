'use client'
import { createContext, ReactNode, useContext, useState } from 'react'

type Notification = {
	id: string
	message: string
	type: 'success' | 'error' | 'info'
}

type NotificationContextType = {
	notify: (message: string, type?: Notification['type']) => void
}

const NotificationContext = createContext<NotificationContextType | undefined>(
	undefined
)

export function NotificationProvider({ children }: { children: ReactNode }) {
	const [notifications, setNotifications] = useState<Notification[]>([])

	const notify = (message: string, type: Notification['type'] = 'info') => {
		const id = Date.now().toString()
		setNotifications(prev => [...prev, { id, message, type }])

		// авто-удаление через 5 секунд
		setTimeout(() => {
			setNotifications(prev => prev.filter(n => n.id !== id))
		}, 5000)
	}

	return (
		<NotificationContext.Provider value={{ notify }}>
			{children}
			{/* рендер уведомлений поверх всего */}
			<div className='fixed top-5 right-5 flex flex-col space-y-2 z-50'>
				{notifications.map(n => (
					<div
						key={n.id}
						className={`px-4 py-2 rounded shadow text-white cursor-pointer ${
							n.type === 'success'
								? 'bg-green-500'
								: n.type === 'error'
								? 'bg-red-500'
								: 'bg-blue-500'
						}`}
						onClick={() =>
							setNotifications(prev => prev.filter(x => x.id !== n.id))
						}
					>
						{n.message}
					</div>
				))}
			</div>
		</NotificationContext.Provider>
	)
}

// хук для использования уведомлений
export const useNotification = () => {
	const context = useContext(NotificationContext)
	if (!context)
		throw new Error('useNotification must be used within NotificationProvider')
	return context
}
