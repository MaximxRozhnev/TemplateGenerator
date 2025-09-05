import { PATHS } from '@/constants/routes.constants'
import Image from 'next/image'
import Link from 'next/link'

export default function Logo() {
	return (
		<Link href={PATHS.HOME.path}>
			<Image
				src='/logo.png'
				alt='Лого'
				width={199}
				height={80}
				className='hidden sm:block rounded-md cursor-pointer hover:scale-105 transition-transform duration-300 w-24 sm:w-32 md:w-40 lg:w-48 xl:w-56 h-auto'
			/>
		</Link>
	)
}
