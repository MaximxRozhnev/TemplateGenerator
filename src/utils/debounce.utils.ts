// utils/debounce.ts
import { useEffect, useState } from 'react'

/**
 * Хук useDebounce
 * @param value Значение для дебаунса
 * @param delay Задержка в мс
 */
export function useDebounce<T>(value: T, delay: number = 300): T {
	const [debouncedValue, setDebouncedValue] = useState(value)

	useEffect(() => {
		const handler = setTimeout(() => setDebouncedValue(value), delay)

		return () => clearTimeout(handler)
	}, [value, delay])

	return debouncedValue
}
