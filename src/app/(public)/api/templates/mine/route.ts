// app/api/templates/mine/route.ts
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth/next'
import { NextResponse } from 'next/server'

export async function GET(req: Request) {
	const session = await getServerSession(authOptions)

	if (!session) {
		return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
	}

	const templates = await prisma.template.findMany({
		where: { userId: Number(session.user.id) },
		include: { variables: true },
	})

	return NextResponse.json(templates)
}
