import { HTMLAttributes, ReactNode } from 'react'

interface HeadingProps extends HTMLAttributes<HTMLHeadingElement> {
	children: ReactNode
}

export function Heading({ children, className, ...props }: HeadingProps) {
	return (
		<h1 className={`text-md md:text-xl ${className || ''}`} {...props}>
			{children}
		</h1>
	)
}
