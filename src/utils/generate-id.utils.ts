import { nanoid } from 'nanoid'

/**
 * Генерирует уникальный ID
 * @param prefix - необязательный префикс (например, 'text', 'block')
 * @returns строка вида "text_xxx..."
 */
export function generateId(prefix?: string): string {
	const id = nanoid()
	return prefix ? `${prefix}_${id}` : id
}
