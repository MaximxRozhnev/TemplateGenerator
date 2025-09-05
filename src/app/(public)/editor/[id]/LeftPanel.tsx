'use client'

import ButtonCustom from '@/app/components/ButtonCustom'
import { Heading } from '@/app/components/Heading'
import InputField from '@/app/components/InputField'
import { useNotification } from '@/app/components/providers/NotificationProvider'
import { TextVariable } from '@/types/text-variables'
import { ArrowLeft, Info, Trash2 } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

export default function LeftPanel({
	handleImageChange,
	addText,
	handleSave,
	variables,
	setVariables,
	title,
	setTitle,
	description,
	setDescription,
}: {
	handleImageChange: (e: React.ChangeEvent<HTMLInputElement>) => void
	addText: () => void
	handleSave: () => void
	variables: TextVariable[]
	setVariables: React.Dispatch<React.SetStateAction<TextVariable[]>>
	title: string
	setTitle: React.Dispatch<React.SetStateAction<string>>
	description: string
	setDescription: React.Dispatch<React.SetStateAction<string>>
}) {
	const [isVarEditorOpen, setVarEditorOpen] = useState(false)
	const [newVar, setNewVar] = useState<TextVariable>({
		name: '',
		default: '',
	})
	const router = useRouter()
	const { notify } = useNotification()

	const handleSaveWithVariables = () => {
		if (newVar.name) {
			setVariables(prev => [...prev, newVar])
			setNewVar({ name: '', default: '' })
		}
		handleSave()
	}

	const handleAddVariable = () => {
		if (!newVar.name) return

		// Проверка на дубликат
		const exists = variables.some(v => v.name === newVar.name)
		if (exists) {
			notify(`Переменная с именем "${newVar.name}" уже существует`, 'error')
			return
		}

		setVariables([...variables, newVar])
		setNewVar({ name: '', default: '' })
	}

	const handleClick = () => {
		router.push('/') // переход на главную страницу
	}

	return (
		<div className='w-[15%] bg-gray-200 flex flex-col p-4 gap-2'>
			<Heading>Панель управления:</Heading>

			<ButtonCustom
				onClick={handleClick}
				color='blue'
				className='flex items-center justify-center'
			>
				{/* p-2 text-md text-white border bg-blue-500 rounded-md hover:bg-blue-600 transition-colors duration-300 mb-4 */}
				<ArrowLeft className='w-5 h-5 mr-1' />
				Назад
			</ButtonCustom>

			{/* Новые поля для названия и описания */}
			<InputField
				type='text'
				placeholder='Название шаблона'
				value={title}
				onChange={e => setTitle(e.target.value)}
				className='border p-1 rounded w-full text-sm'
			/>

			<InputField
				type='text'
				placeholder='Описание шаблона'
				value={description}
				onChange={e => setDescription(e.target.value)}
				className='border p-1 rounded w-full text-sm'
			/>

			<input
				type='file'
				accept='image/*'
				onChange={handleImageChange}
				className='block w-full text-sm text-gray-700 border border-gray-300 rounded-md p-2 cursor-pointer
                     file:border-0 file:bg-blue-500 file:text-white file:px-4 file:py-2
                     file:rounded-md file:cursor-pointer hover:file:bg-blue-600 transition-colors duration-300'
			/>

			<ButtonCustom
				onClick={addText}
				color='blue'
				// className='p-2 text-md text-white border bg-blue-500 rounded-md hover:bg-blue-600 transition-colors duration-300'
			>
				Добавить текст
			</ButtonCustom>

			<ButtonCustom
				onClick={handleSaveWithVariables}
				color='green'
				// className='p-2 text-md text-white border bg-green-500 rounded-md hover:bg-green-600 transition-colors duration-300'
			>
				Сохранить
			</ButtonCustom>

			{/* Кнопка Редактор переменных */}
			<ButtonCustom onClick={() => setVarEditorOpen(true)} color='purple'>
				Редактор переменных
			</ButtonCustom>

			{/* Модальное окно редактора переменных */}
			{isVarEditorOpen && (
				<div className='fixed top-0 left-0 w-full h-full bg-black/40 flex items-center justify-center z-50'>
					<div className='bg-white rounded-md p-4 w-96 shadow-lg flex flex-col gap-2'>
						<div className='flex items-center justify-between mb-2'>
							<Heading>Редактор переменных:</Heading>
							<div className='relative group'>
								<Info className='w-4 h-4 text-gray-500 cursor-pointer' />
								<span className='absolute right-0 -top-6 w-max bg-gray-700 text-white text-md px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity'>
									{`Здесь можно создавать и редактировать переменные. В тексте используйте {{Название переменной}}!`}
								</span>
							</div>
						</div>

						<InputField
							type='text'
							placeholder='Имя переменной'
							value={newVar.name}
							onChange={e => setNewVar({ ...newVar, name: e.target.value })}
							className='border p-1 rounded w-full text-sm'
						/>

						<InputField
							type='text'
							placeholder='Значение по умолчанию'
							value={newVar.default.toString()}
							onChange={e => setNewVar({ ...newVar, default: e.target.value })}
							className='border p-1 rounded w-full text-sm'
						/>

						<div className='flex gap-2 mt-2'>
							<button
								onClick={handleAddVariable}
								className='flex-1 bg-green-500 text-white p-2 rounded hover:bg-green-600'
							>
								Добавить
							</button>
							<button
								onClick={() => setVarEditorOpen(false)}
								className='flex-1 bg-red-500 text-white p-2 rounded hover:bg-red-600'
							>
								Закрыть
							</button>
						</div>

						{variables.length > 0 && (
							<div className='mt-2 border-t pt-2'>
								<Heading>Список переменных:</Heading>
								<ul className='text-sm'>
									{variables.map((v, i) => (
										<li
											key={i}
											className='flex items-center justify-between gap-4 py-0.5'
										>
											<span>
												Название: {v.name}, Значение по умолчанию: {v.default}
											</span>
											<button
												onClick={() => {
													setVariables(prev =>
														prev.filter((_, idx) => idx !== i)
													)
												}}
												className='text-red-500 hover:text-red-700 text-sm'
											>
												<Trash2 className='w-4 h-4' />
											</button>
										</li>
									))}
								</ul>
							</div>
						)}
					</div>
				</div>
			)}
		</div>
	)
}
