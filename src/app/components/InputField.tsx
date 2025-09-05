'use client'

import ButtonCustom from './ButtonCustom'

interface InputFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
	label?: string
	error?: string
}

export default function InputField({
	label,
	error,
	className,
	value,
	onChange,
	...props
}: InputFieldProps) {
	return (
		<div className='w-full'>
			{label && <label className='mb-1 block font-medium'>{label}</label>}
			<div className='relative inline-block w-full'>
				<input
					{...props}
					value={value}
					onChange={onChange}
					className={`px-1 py-1 border-2 rounded focus:outline-none  border-gray-300 focus:border-gray-400 w-full 
					text-sm
					md:px-3 md:py-2 md:text-xl
						
						${error ? 'border-red-500' : 'border-blue-500'} ${className || ''}`}
				/>
				{value && (
					<ButtonCustom
						onClick={() => onChange?.({ target: { value: '' } } as any)}
						noSize={true}
						className='absolute right-2 top-1/2 transform -translate-y-1/2 text-red-400 hover:text-gray-600 text-lg md:text-2xl'
					>
						×
					</ButtonCustom>
				)}
			</div>

			{error && <p className='text-red-500 text-sm mt-1'>{error}</p>}
		</div>
	)
}
