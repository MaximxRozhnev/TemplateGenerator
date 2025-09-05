// lib/auth.ts
import { PATHS } from '@/constants/routes.constants'
import bcrypt from 'bcrypt'
import { NextAuthOptions } from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import { prisma } from './prisma'

export const authOptions: NextAuthOptions = {
	providers: [
		CredentialsProvider({
			name: 'Credentials',
			credentials: {
				email: { type: 'text' },
				password: { type: 'password' },
			},
			async authorize(credentials) {
				if (!credentials?.email || !credentials?.password) return null

				const user = await prisma.user.findUnique({
					where: { email: credentials.email },
					include: { role: true },
				})

				if (!user || !user.isActive) return null

				const isValid = await bcrypt.compare(
					credentials.password,
					user.password
				)
				if (!isValid) return null

				return {
					id: user.id.toString(),
					email: user.email,
					name: user.name,
					role: user.role.name,
					roleDesc: user.role.description,
				}
			},
		}),
	],
	session: { strategy: 'jwt', maxAge: 30 * 24 * 60 * 60 },
	jwt: { secret: process.env.NEXTAUTH_SECRET },
	callbacks: {
		jwt: async ({ token, user }) => {
			if (user) {
				token.id = user.id
				token.email = user.email
				token.role = user.role
				token.roleDesc = user.roleDesc
			}
			return token
		},
		session: async ({ session, token }) => {
			if (token) {
				session.user.id = token.id
				session.user.email = token.email
				session.user.role = token.role
				session.user.roleDesc = token.roleDesc
			}
			return session
		},
	},
	pages: { signIn: PATHS.AUTH.path },
}
