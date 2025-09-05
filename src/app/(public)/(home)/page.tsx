'use client'

import ButtonCustom from '@/app/components/ButtonCustom'
import ConfirmModal from '@/app/components/ConfirmModal'
import { Heading } from '@/app/components/Heading'
import InputField from '@/app/components/InputField'
import { useNotification } from '@/app/components/providers/NotificationProvider'
import TemplateCard from '@/app/components/TemplateCard'
import { Plus } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

import { refreshTemplates } from '@/store/templatesTriggerSlice'
import { useDebounce } from '@/utils/debounce.utils'
import { useDispatch } from 'react-redux'

interface Template {
	id: number
	name: string
	description?: string
	background: string
}

export default function HomePage() {
	const [templates, setTemplates] = useState<Template[]>([])
	const [search, setSearch] = useState('')
	const debouncedSearch = useDebounce(search, 1500)

	const [page, setPage] = useState(1)
	const [perPage, setPerPage] = useState(5)
	const [total, setTotal] = useState(0)
	const [isLoading, setIsLoading] = useState(false)
	const [deleteId, setDeleteId] = useState<number | null>(null)
	const { notify } = useNotification()

	const dispatch = useDispatch()
	const router = useRouter()

	const handleAddTemplate = async () => {
		try {
			// Создаём новый шаблон через API
			const res = await fetch('/api/templates/create', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					name: 'Новый шаблон', // дефолтное имя
					description: 'Новый шаблон',
					background: '',
				}),
			})

			if (!res.ok) throw new Error('Ошибка при создании шаблона')

			const data = await res.json()
			const newTemplateId = data.id

			// Переходим на страницу редактора созданного шаблона
			router.push(`/editor/${newTemplateId}`)
		} catch (err) {
			console.error(err)
			alert('Не удалось создать шаблон')
		}
	}

	const fetchTemplates = async () => {
		try {
			setIsLoading(true)
			const res = await fetch(
				`/api/templates?search=${debouncedSearch}&page=${page}&limit=${perPage}`
			)
			const data = await res.json()
			setTemplates(data.templates)
			setTotal(data.total)
		} catch (err) {
			console.error(err)
		} finally {
			setIsLoading(false)
		}
	}

	// 🚀 Запрос только когда debouncedSearch меняется
	useEffect(() => {
		fetchTemplates()
	}, [debouncedSearch, page, perPage])

	const totalPages = Math.ceil(total / perPage)
	const pages = Array.from({ length: totalPages }, (_, i) => i + 1)

	const handleDeleteClick = (id: number) => setDeleteId(id)

	const handleEditClick = (id: number) => {
		router.push(`/editor/${id}`)
	}

	const handleConfirmDelete = async () => {
		if (deleteId === null) return

		try {
			const res = await fetch(`/api/templates/${deleteId}`, {
				method: 'DELETE',
			})
			const data = await res.json()
			if (!res.ok) throw new Error(data.error)
			notify(data.message, 'success')
			fetchTemplates()
			dispatch(refreshTemplates())
		} catch (err) {
			console.error(err)
			notify('Ошибка при удалении', 'error')
		} finally {
			setDeleteId(null)
		}
	}

	return (
		<div
			className='p-8 mx-2 space-y-4 bg-white rounded-2xl my-5 min-h-[50vh]
		lg:mx-[15%]'
		>
			{/* Поиск и выбор количества на странице */}
			<div className='flex flex-wrap items-center justify-between mb-4 gap-2'>
				{/* Поле поиска */}
				<div className='relative flex-1 min-w-[200px]'>
					<InputField
						className='text-black w-full px-2 py-1 sm:px-3 sm:py-2'
						type='text'
						placeholder='Поиск по названию или описанию'
						value={search}
						onChange={e => {
							setSearch(e.target.value)
							setPage(1)
						}}
					/>
				</div>

				{/* Select */}
				<div className='min-w-[100px]'>
					<select
						value={perPage}
						onChange={e => {
							setPerPage(parseInt(e.target.value))
							setPage(1)
						}}
						className='w-full px-1 py-1 border-2 rounded focus:outline-none border-gray-300 focus:border-gray-400 text-sm md:px-3 md:py-2.5 md:text-lg'
					>
						{[2, 5, 10, 15, 25].map(num => (
							<option key={num} value={num}>
								{num} на странице
							</option>
						))}
					</select>
				</div>
			</div>

			<Heading>Шаблоны:</Heading>

			<ButtonCustom
				onClick={handleAddTemplate}
				className='flex items-center gap-1 bg-green-500 text-white px-3 py-1 rounded hover:bg-green-600 transition-colors'
			>
				<Plus className='w-4 h-4' />
				Добавить
			</ButtonCustom>
			{/* Лоадер */}
			{isLoading ? (
				<div className='flex justify-center py-10 text-gray-500'>
					Загрузка...
				</div>
			) : (
				<>
					<div className='grid grid-cols-1 2xl:grid-cols-2 gap-3 md:gap-5 xl:gap-8'>
						{templates?.map(t => (
							<TemplateCard
								key={t.id}
								id={t.id}
								name={t.name}
								description={t.description}
								background={t.background}
								onEdit={handleEditClick}
								onDelete={handleDeleteClick}
							/>
						))}
					</div>

					{/* Пагинация */}
					{totalPages > 1 && (
						<div className='flex justify-center space-x-1 mt-4'>
							<ButtonCustom
								onClick={() => setPage(1)}
								disabled={page === 1}
								className='px-2 py-1 border rounded disabled:opacity-50'
							>
								«
							</ButtonCustom>
							<ButtonCustom
								onClick={() => setPage(prev => Math.max(prev - 1, 1))}
								disabled={page === 1}
								className='px-2 py-1 border rounded disabled:opacity-50'
							>
								‹
							</ButtonCustom>

							{pages
								.filter(
									p => Math.abs(p - page) <= 2 || p === 1 || p === totalPages
								)
								.map((p, i, arr) => {
									const isGap = i > 0 && p - arr[i - 1] > 1
									return (
										<span key={p}>
											{isGap && <span className='px-2'>...</span>}
											<ButtonCustom
												onClick={() => setPage(p)}
												color={`${p === page ? 'now' : 'blue'}`}
											>
												{p}
											</ButtonCustom>
										</span>
									)
								})}

							<ButtonCustom
								onClick={() => setPage(prev => Math.min(prev + 1, totalPages))}
								disabled={page === totalPages}
								className='px-2 py-1 border rounded disabled:opacity-50'
							>
								›
							</ButtonCustom>
							<ButtonCustom
								onClick={() => setPage(totalPages)}
								disabled={page === totalPages}
								className='px-2 py-1 border rounded disabled:opacity-50'
							>
								»
							</ButtonCustom>
						</div>
					)}
				</>
			)}

			{/* Модалка подтверждения удаления */}
			<ConfirmModal
				isOpen={deleteId !== null}
				onConfirm={handleConfirmDelete}
				onCancel={() => setDeleteId(null)}
			/>
		</div>
	)
}
