'use client'

import Image from 'next/image'
import ButtonCustom from './ButtonCustom'
import { Heading } from './Heading'

interface TemplateCardProps {
	id: number
	name: string
	description?: string
	background: string
	onDelete?: (id: number) => void
	onEdit?: (id: number) => void
}

export default function TemplateCard({
	id,
	name,
	description,
	background,
	onDelete,
	onEdit,
}: TemplateCardProps) {
	return (
		<div className='bg-white rounded shadow hover:shadow-lg transition transform flex items-center hover:scale-105 border-2 border-gray-300 p-2 space-x-2 md:p-4 md:space-x-4 lg:p-6 lg:space-x-6 xl:p-8 xl:space-x-8'>
			{/* Картинка слева */}
			<Image
				src={
					!!background
						? `/templates/${id}/${background}`
						: '/defaultBackground.png'
				}
				alt={name}
				width={100}
				height={100}
				className='hidden sm:block rounded object-cover flex-shrink-0 sm:w-14 sm:h-14 lg:w-16 lg:h-16 xl:w-24 xl:h-24'
			/>

			{/* Контент справа */}
			<div className='flex-1 flex flex-col justify-center overflow-hidden'>
				{/* Заголовок */}
				<Heading className='text-gray-900 truncate font-md'>{name}</Heading>

				{/* Описание */}
				{description && (
					<p className='text-gray-600 text-xs md:text-sm mt-2 line-clamp-2'>
						{description}
					</p>
				)}
			</div>

			{/* Кнопки справа */}
			<div className='flex flex-col space-y-2 flex-shrink-0'>
				{onEdit && (
					<ButtonCustom
						color='blue'
						className='lg:text-base'
						onClick={() => onEdit(id)}
					>
						Редактировать
					</ButtonCustom>
				)}

				{onDelete && (
					<ButtonCustom
						color='red'
						className='lg:text-base'
						onClick={() => onDelete(id)}
					>
						Удалить
					</ButtonCustom>
				)}
			</div>
		</div>
	)
}
