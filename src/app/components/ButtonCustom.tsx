import React from 'react'

type Color = 'blue' | 'red' | 'green' | 'gray' | 'now' | 'empty' | 'purple'

interface ButtonCustomProps {
	children: React.ReactNode
	onClick?: () => void
	color?: Color
	className?: string
	disabled?: boolean
	noSize?: boolean
}

export default function ButtonCustom({
	children,
	onClick,
	color = 'empty',
	className = '',
	disabled = false,
	noSize = false,
}: ButtonCustomProps) {
	const colors: Record<Color, string> = {
		empty: '',
		blue: 'bg-blue-500 hover:bg-blue-600 text-white',
		purple: 'bg-purple-500 hover:bg-purple-600 text-white',
		now: 'bg-neutral-200 text-black hover:bg-blue-600 hover:text-white',
		red: 'bg-red-500 hover:bg-red-600 text-white',
		green: 'bg-green-500 hover:bg-green-600 text-white',
		gray: 'bg-gray-500 hover:bg-gray-600 text-white',
	}

	const responsiveSize =
		'text-xs py-1 px-2 sm:text-sm sm:py-1.5 sm:px-3 md:text-base md:py-2 md:px-4 lg:text-lg lg:px-2.5 lg:px-5'

	return (
		<button
			onClick={onClick}
			disabled={disabled}
			className={`rounded transition ${colors[color]} ${
				noSize ? '' : responsiveSize
			} ${className}`}
		>
			{children}
		</button>
	)
}
