// app/editor/[id]/page.tsx
import { prisma } from '@/lib/prisma'
import { TemplateTable } from '@/types/template.type'
import EditorTemplate from './EditorTemplate'

interface Props {
	params: { id: string }
}
export default async function Page({ params }: Props) {
	const { id } = await params // await params
	const templateId = parseInt(id)

	if (isNaN(templateId)) return <div>Неверный ID шаблона</div>

	const templateFromDb = await prisma.template.findUnique({
		where: { id: templateId },
		include: { variables: true },
	})

	if (!templateFromDb) return <div>Шаблон не найден</div>

	const template: TemplateTable = {
		id: templateFromDb.id,
		name: templateFromDb.name,
		scaleX: templateFromDb.scaleX ?? 1,
		scaleY: templateFromDb.scaleY ?? 1,
		description: templateFromDb.description,
		background: templateFromDb.background,
		createdAt: templateFromDb.createdAt,
		updatedAt: templateFromDb.updatedAt,
		htmlCode: templateFromDb.htmlCode as any,
		userId: templateFromDb.userId,
		variables: templateFromDb.variables.map(v => ({
			id: v.id,
			name: v.name,
			type: 'text',
			default: v.default,
			templateId: v.templateId,
		})),
	}

	return <EditorTemplate template={template} />
}
