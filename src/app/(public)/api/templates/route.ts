import { prisma } from '@/lib/prisma'
import { NextResponse } from 'next/server'

export async function GET(req: Request) {
	try {
		const { searchParams } = new URL(req.url)
		const search = searchParams.get('search') || ''
		const page = parseInt(searchParams.get('page') || '1')
		const limit = parseInt(searchParams.get('limit') || '10')
		const skip = (page - 1) * limit

		const where = search
			? {
					OR: [
						{ name: { contains: search } },
						{ description: { contains: search } },
					],
			  }
			: {}

		const templates = await prisma.template.findMany({
			where,
			include: { variables: true },
			skip,
			take: limit,
			orderBy: { createdAt: 'desc' },
		})

		const total = await prisma.template.count({ where })

		return NextResponse.json({ templates, total })
	} catch (err) {
		console.error('Ошибка при получении шаблонов:', err)
		return NextResponse.json({ error: 'Ошибка сервера' }, { status: 500 })
	}
}
