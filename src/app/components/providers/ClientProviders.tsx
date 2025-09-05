'use client'

import { store } from '@/store/store'
import { ReactNode } from 'react'
import { Provider } from 'react-redux'
import { NotificationProvider } from './NotificationProvider'

export default function ClientProviders({ children }: { children: ReactNode }) {
	return (
		<Provider store={store}>
			<NotificationProvider>{children}</NotificationProvider>
		</Provider>
	)
}
