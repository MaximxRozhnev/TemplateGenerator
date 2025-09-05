import { JsonValue } from '@prisma/client/runtime/library'

export interface VariableTable {
	id: number
	name: string
	type: string
	default: string | null
	templateId: number
}

export interface TemplateTable {
	id: number
	name: string
	scaleX: number
	scaleY: number
	description: string | null
	background: string
	createdAt: Date
	updatedAt: Date
	htmlCode: JsonValue
	userId: number
	variables: VariableTable[]
}
