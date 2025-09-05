import InputField from '../InputField'

export default function SearchTemplate() {
	return (
		<div className='flex items-center space-x-4'>
			<form className='flex items-center space-x-2'>
				<InputField
					type='text'
					placeholder='Поиск по шаблонам...'
					className='px-2 py-1 border border-gray-500 rounded focus:outline-none focus:border-blue-500 transition-colors duration-500'
				/>
				<button
					type='submit'
					className='px-3 py-1 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors duration-300'
				>
					Найти
				</button>
			</form>
		</div>
	)
}
