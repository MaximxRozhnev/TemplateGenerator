import { Heading } from '@/app/components/Heading'
import { TextElement } from '@/types/text-element'
import { useDebounce } from '@/utils/debounce.utils'
import { Move, Trash2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

export default function RightPanel({
	texts,
	setTexts,
}: {
	texts: TextElement[]
	setTexts: React.Dispatch<React.SetStateAction<TextElement[]>>
}) {
	const [popup, setPopup] = useState<{
		x: number
		y: number
		textId: string | null
		isDragging: boolean
		offsetX: number
		offsetY: number
	}>({
		x: 0,
		y: 0,
		textId: null,
		isDragging: false,
		offsetX: 0,
		offsetY: 0,
	})
	// Загрузка шрифтов для уже существующих текстов при монтировании
	useEffect(() => {
		texts.forEach(t => {
			if (t.fontFamily) {
				loadGoogleFont(t.fontFamily)
				setFontInputs(prev => ({
					...prev,
					[t.id]: t.fontFamily, // берем fontFamily из t, а не e.target.value
				}))
			}
		})
	}, [texts])

	const [fontInputs, setFontInputs] = useState<Record<string, string>>(
		Object.fromEntries(texts.map(t => [t.id, t.fontFamily]))
	)

	const popupRef = useRef<HTMLDivElement>(null)

	const activeText = texts.find(t => t.id === popup.textId)
	const debouncedFont = useDebounce(
		activeText ? fontInputs[activeText.id] || '' : '',
		1000
	)

	useEffect(() => {
		if (!activeText) return
		if (debouncedFont !== activeText.fontFamily) {
			handleChange('fontFamily', debouncedFont)
			loadGoogleFont(debouncedFont)
		}
	}, [debouncedFont, activeText])

	// Закрытие при клике вне popup
	useEffect(() => {
		const handleClickOutside = (e: MouseEvent) => {
			if (popupRef.current && !popupRef.current.contains(e.target as Node)) {
				setPopup(prev => ({ ...prev, textId: null }))
			}
		}
		document.addEventListener('mousedown', handleClickOutside)
		return () => document.removeEventListener('mousedown', handleClickOutside)
	}, [])

	const loadGoogleFont = (fontName: string, weights: number[] = [400, 700]) => {
		const cleanName = fontName.trim().replace(/\s+/g, '+')
		const linkId = `google-font-${cleanName}`
		if (document.getElementById(linkId)) return
		const link = document.createElement('link')
		link.id = linkId
		link.rel = 'stylesheet'
		link.href = `https://fonts.googleapis.com/css2?family=${cleanName}:wght@${weights.join(
			';'
		)}&display=swap`
		document.head.appendChild(link)
	}

	const handleContextMenu = (e: React.MouseEvent, id: string) => {
		e.preventDefault()
		setPopup({
			x: e.clientX,
			y: e.clientY,
			textId: id,
			isDragging: false,
			offsetX: 0,
			offsetY: 0,
		})
	}

	const handleDelete = () => {
		if (popup.textId !== null) {
			setTexts(prev => prev.filter(t => t.id !== popup.textId))
			setPopup({ ...popup, textId: null })
		}
	}

	// Drag handlers
	const handleMouseDown = (e: React.MouseEvent) => {
		setPopup(prev => ({
			...prev,
			isDragging: true,
			offsetX: e.clientX - prev.x,
			offsetY: e.clientY - prev.y,
		}))
	}

	const handleMouseMove = (e: React.MouseEvent) => {
		if (popup.isDragging) {
			setPopup(prev => ({
				...prev,
				x: e.clientX - prev.offsetX,
				y: e.clientY - prev.offsetY,
			}))
		}
	}

	const handleMouseUp = () => {
		setPopup(prev => ({ ...prev, isDragging: false }))
	}

	// Изменение свойств текста
	const handleChange = (field: keyof TextElement, value: any) => {
		if (popup.textId === null) return
		setTexts(prev =>
			prev.map(t => (t.id === popup.textId ? { ...t, [field]: value } : t))
		)
	}

	return (
		<div
			className='w-[15%] bg-gray-200 flex flex-col p-4 gap-2 overflow-y-auto relative'
			onMouseMove={handleMouseMove}
			onMouseUp={handleMouseUp}
		>
			<Heading>Слои:</Heading>

			{texts.length === 0 && (
				<p className='text-gray-500 text-sm'>Нет добавленных текстов</p>
			)}

			{texts.map(text => (
				<div
					key={text.id}
					onContextMenu={e => handleContextMenu(e, text.id)}
					className='flex items-center justify-between p-2 bg-white rounded shadow-sm cursor-context-menu'
				>
					<span className='text-[14px] text-gray-700 block w-full h-6 overflow-hidden whitespace-nowrap truncate'>
						{text.content}
					</span>

					<button
						onClick={() => setTexts(prev => prev.filter(t => t.id !== text.id))}
						className='ml-2 text-red-500 hover:text-red-700'
					>
						<Trash2 className='w-4 h-4' />
					</button>
				</div>
			))}

			{/* Плавающее окно настроек */}
			{popup.textId !== null && activeText && (
				<div
					ref={popupRef} // <--- добавляем ref
					style={{
						top: popup.y,
						left: popup.x,
					}}
					className='fixed bg-white shadow-lg rounded-md border w-64 p-3 z-50'
				>
					{/* Заголовок окна (движение) */}
					<div
						className='flex items-center justify-between cursor-move border-b pb-1 mb-2'
						onMouseDown={handleMouseDown}
					>
						<span className='text-sm font-medium'>Свойства текста</span>
						<Move className='w-4 h-4 text-gray-400' />
					</div>

					{/* Поля настроек */}
					<div className='flex flex-col gap-2 text-sm'>
						<label>
							Текст:
							<input
								type='text'
								value={activeText.content}
								onChange={e => handleChange('content', e.target.value)}
								className='w-full border rounded p-1 text-sm'
							/>
						</label>

						<label>
							Шрифт:
							<input
								type='text'
								value={fontInputs[activeText.id] || ''}
								onChange={e =>
									setFontInputs(prev => ({
										...prev,
										[activeText.id]: e.target.value,
									}))
								}
								className='w-full border rounded p-1 text-sm'
							/>
						</label>

						<label>
							Размер:
							<input
								type='number'
								value={activeText.fontSize}
								onChange={e => handleChange('fontSize', Number(e.target.value))}
								className='w-full border rounded p-1 text-sm'
							/>
						</label>

						<label>
							Цвет:
							<input
								type='color'
								value={activeText.color}
								onChange={e => handleChange('color', e.target.value)}
								className='w-full border rounded p-1 text-sm'
							/>
						</label>

						<label>
							Жирность:
							<select
								value={activeText.fontWeight}
								onChange={e => handleChange('fontWeight', e.target.value)}
								className='w-full border rounded p-1 text-sm'
							>
								<option value='normal'>Обычный</option>
								<option value='bold'>Жирный</option>
								{/* <option value='lighter'>Тонкий</option> */}
							</select>
						</label>

						<label>
							Стиль:
							<select
								value={activeText.fontStyle}
								onChange={e => handleChange('fontStyle', e.target.value)}
								className='w-full border rounded p-1 text-sm'
							>
								<option value='normal'>Обычный</option>
								<option value='italic'>Курсив</option>
							</select>
						</label>

						<label>
							Выравнивание:
							<select
								value={activeText.textAlign}
								onChange={e =>
									handleChange(
										'textAlign',
										e.target.value as TextElement['textAlign']
									)
								}
								className='w-full border rounded p-1 text-sm'
							>
								<option value='left'>Слева</option>
								<option value='center'>По центру</option>
								<option value='right'>Справа</option>
								<option value='justify'>По ширине</option>
							</select>
						</label>

						<label>
							Межбуквенное расстояние:
							<input
								type='number'
								value={activeText.letterSpacing}
								onChange={e =>
									handleChange('letterSpacing', Number(e.target.value))
								}
								className='w-full border rounded p-1 text-sm'
							/>
						</label>

						<label>
							Межстрочный интервал:
							<input
								type='number'
								value={activeText.lineHeight}
								onChange={e =>
									handleChange('lineHeight', Number(e.target.value))
								}
								className='w-full border rounded p-1 text-sm'
							/>
						</label>

						<label>
							Обводка ширина:
							<input
								type='number'
								value={activeText.textStrokeWidth ?? 0}
								onChange={e =>
									handleChange('textStrokeWidth', Number(e.target.value))
								}
								className='w-full border rounded p-1 text-sm'
							/>
						</label>

						<label>
							Обводка цвет:
							<input
								type='color'
								value={activeText.textStrokeColor ?? '#000000'}
								onChange={e => handleChange('textStrokeColor', e.target.value)}
								className='w-full border rounded p-1 text-sm'
							/>
						</label>

						<label>
							Тень:
							<input
								type='text'
								placeholder='пример: 2px 2px 5px #000'
								value={activeText.textShadow ?? ''}
								onChange={e => handleChange('textShadow', e.target.value)}
								className='w-full border rounded p-1 text-sm'
							/>
						</label>
					</div>

					{/* Удаление */}
					<button
						className='mt-3 flex items-center gap-2 px-2 py-1 hover:bg-gray-100 w-full text-sm text-red-500'
						onClick={handleDelete}
					>
						<Trash2 className='w-4 h-4' /> Удалить
					</button>
				</div>
			)}
		</div>
	)
}
