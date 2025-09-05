'use client'
import { ChangeEvent, useEffect, useRef, useState } from 'react'

import { useNotification } from '@/app/components/providers/NotificationProvider'
import { TemplateTable } from '@/types/template.type'
import { TextElement } from '@/types/text-element'
import { TextVariable } from '@/types/text-variables'
import { Rnd } from 'react-rnd'
import LeftPanel from './LeftPanel'
import RightPanel from './RightPanel'

import { generateId } from '@/utils/generate-id.utils'

interface EditorTemplateProps {
	template?: TemplateTable // template может быть опциональным
}

export default function EditorTemplate({ template }: EditorTemplateProps) {
	const [naturalSize, setNaturalSize] = useState({ width: 0, height: 0 })
	const imageRef = useRef<HTMLImageElement>(null) // создаём ref для <img>
	const { notify } = useNotification()

	const [imageSrc, setImageSrc] = useState<string>(
		`/templates/${template?.id}/${template?.background}` || ''
	)
	const [texts, setTexts] = useState<TextElement[]>(
		template?.htmlCode
			? Array.isArray(template.htmlCode)
				? (template.htmlCode as TextElement[])
				: JSON.parse(template.htmlCode as string)
			: []
	)

	const [variables, setVariables] = useState<TextVariable[]>(
		template?.variables
			? Array.isArray(template.variables)
				? (template.variables as TextVariable[])
				: JSON.parse(template.variables as string)
			: []
	)

	const [title, setTitle] = useState<string>(template?.name || '')
	const [description, setDescription] = useState<string>(
		template?.description || ''
	)

	const addText = () => {
		const newText: TextElement = {
			id: generateId(),
			content: 'Новый текст',
			fontFamily: 'Roboto',
			fontSize: 20,
			color: '#000000',
			fontWeight: 'normal',
			fontStyle: 'normal',
			textAlign: 'left',
			letterSpacing: 0,
			lineHeight: 1.2,
			x: 50,
			y: 50,
			width: 200,
		}
		setTexts(prev => [...prev, newText])
	}

	useEffect(() => {
		if (!imageSrc) return

		const img = new Image()
		img.onload = () => {
			setNaturalSize({ width: img.width, height: img.height })
		}
		img.src = imageSrc
	}, [imageSrc])

	const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0]
		if (!file) return
		const reader = new FileReader()
		reader.onload = ev => {
			if (ev.target?.result) setImageSrc(ev.target.result as string)
		}
		reader.readAsDataURL(file)
	}

	const handleSave = async () => {
		if (!naturalSize.width || !imageRef.current) return

		const displayedWidth = imageRef.current.width
		const displayedHeight = imageRef.current.height

		const scaleX = naturalSize.width / displayedWidth
		const scaleY = naturalSize.height / displayedHeight

		const result = texts.map(t => ({
			...t,
			x: t.x,
			y: t.y,
			width: t.width,
			fontSize: t.fontSize,
			lineHeight: t.lineHeight,
			letterSpacing: t.letterSpacing,
		}))

		const formData = new FormData()
		formData.append('name', title)
		formData.append('scaleX', scaleX.toString())
		formData.append('scaleY', scaleY.toString())
		formData.append('description', description)
		formData.append('texts', JSON.stringify(result))
		formData.append('variables', JSON.stringify(variables))
		if (imageSrc) formData.append('background', imageSrc)

		const res = await fetch(`/api/templates/update/${template?.id}`, {
			method: 'PUT',
			body: formData,
		})

		const data = await res.json()
		if (!res.ok) throw new Error(data.error)
		notify('Шаблон сохранён', 'success')
	}

	return (
		<div className='flex h-screen'>
			<LeftPanel
				handleImageChange={handleImageChange}
				addText={addText}
				handleSave={handleSave}
				variables={variables}
				setVariables={setVariables}
				title={title} // передаём title
				setTitle={setTitle}
				description={description} // передаём description
				setDescription={setDescription}
			/>

			{/* Центральная панель */}
			<div className='w-[70%] flex items-center justify-center relative'>
				{imageSrc ? (
					<div id='editor' className='relative inline-block'>
						<img
							ref={imageRef}
							src={imageSrc}
							// onLoad={handleImageLoad}
							alt='Рабочая область'
							className='max-w-[70vw] h-auto'
						/>

						{texts.map(text => (
							<Rnd
								key={text.id}
								size={{ width: text.width, height: 'auto' }}
								position={{ x: text.x, y: text.y }}
								onDragStop={(e, d) => {
									setTexts(prev =>
										prev.map(t =>
											t.id === text.id ? { ...t, x: d.x, y: d.y } : t
										)
									)
								}}
								onResizeStop={(e, direction, ref, delta, position) => {
									setTexts(prev =>
										prev.map(t =>
											t.id === text.id
												? {
														...t,
														width: ref.offsetWidth,
														x: position.x,
														y: position.y,
												  }
												: t
										)
									)
								}}
							>
								<div
									className='cursor-text'
									style={{
										fontFamily: text.fontFamily,
										fontSize: text.fontSize,
										color: text.color,
										fontWeight: text.fontWeight,
										fontStyle: text.fontStyle,
										textAlign: text.textAlign,
										letterSpacing: text.letterSpacing,
										lineHeight: text.lineHeight,
										textShadow: text.textShadow,
										WebkitTextStroke: text.textStrokeWidth
											? `${text.textStrokeWidth}px ${text.textStrokeColor}`
											: undefined,
									}}
									contentEditable
									suppressContentEditableWarning
									onBlur={e => {
										const value = e.currentTarget.innerText
										setTexts(prev =>
											prev.map(t =>
												t.id === text.id ? { ...t, content: value } : t
											)
										)
									}}
								>
									{text.content}
								</div>
							</Rnd>
						))}
					</div>
				) : (
					<div className='w-[400px] h-[400px] flex items-center justify-center text-gray-500 bg-gray-200'>
						Здесь будет изображение
					</div>
				)}
			</div>

			{/* Правая панель */}
			<RightPanel texts={texts} setTexts={setTexts} />
		</div>
	)
}
