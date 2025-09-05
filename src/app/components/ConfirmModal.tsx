// components/ConfirmModal.tsx
'use client'

import ButtonCustom from './ButtonCustom'
import { Heading } from './Heading'

interface ConfirmModalProps {
	isOpen: boolean
	title?: string
	message?: string
	onConfirm: () => void
	onCancel: () => void
}

export default function ConfirmModal({
	isOpen,
	title = 'Подтвердите действие',
	message = 'Вы уверены?',
	onConfirm,
	onCancel,
}: ConfirmModalProps) {
	if (!isOpen) return null

	return (
		<div className='fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50'>
			<div className='bg-white rounded p-6 w-60 sm:w-80 shadow-lg'>
				<Heading className='mb-2'>{title}</Heading>
				<p className='text-gray-600 mb-4 text-sm lg:text-base'>{message}</p>
				<div className='flex justify-center gap-4'>
					<ButtonCustom onClick={onCancel} color='green'>
						Отмена
					</ButtonCustom>
					<ButtonCustom onClick={onConfirm} color='red'>
						Удалить
					</ButtonCustom>
				</div>
			</div>
		</div>
	)
}
