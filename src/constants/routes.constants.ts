// Интерфейс для одного маршрута
export interface PathItem {
	path: string // Путь, например "/auth"
	title?: string // Название страницы
	protected?: boolean // Необязательное поле: защищенный маршрут
}

// Константа с маршрутами, где ключи — имена
export const PATHS: Record<string, PathItem> = {
	AUTH: { path: '/auth', protected: false },
	HOME: { path: '/', protected: true },
	EDITOR: { path: '/editor', protected: true },
}
