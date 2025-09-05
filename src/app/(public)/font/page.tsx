'use client'

import { useState } from 'react'

export default function FontTestPage() {
	const [font, setFont] = useState('Roboto')
	const [weight, setWeight] = useState('400')

	const handleDownload = () => {
		const url = `/api/font?font=${encodeURIComponent(font)}&weight=${weight}`
		window.open(url, '_blank')
	}

	return (
		<div className='p-6'>
			<h1 className='text-xl font-bold mb-4'>Тест скачивания TTF шрифтов</h1>

			<label className='block mb-2'>
				Название шрифта:
				<input
					type='text'
					value={font}
					onChange={e => setFont(e.target.value)}
					className='border p-1 ml-2'
				/>
			</label>

			<label className='block mb-2'>
				Вес:
				<select
					value={weight}
					onChange={e => setWeight(e.target.value)}
					className='border p-1 ml-2'
				>
					<option value='100'>100</option>
					<option value='200'>200</option>
					<option value='300'>300</option>
					<option value='400'>400</option>
					<option value='500'>500</option>
					<option value='600'>600</option>
					<option value='700'>700</option>
					<option value='800'>800</option>
					<option value='900'>900</option>
				</select>
			</label>

			<button
				onClick={handleDownload}
				className='mt-4 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600'
			>
				Скачать TTF
			</button>
		</div>
	)
}
