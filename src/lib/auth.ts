import NextAuth from 'next-auth'
import Credentials from 'next-auth/providers/credentials'
import bcrypt from 'bcryptjs'
import { db } from '@/db'
import { users } from '@/db/schema'
import { eq } from 'drizzle-orm'

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Credentials({
      credentials: {
        email: { label: 'E-mail', type: 'email' },
        password: { label: 'Wachtwoord', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null
        const [user] = await db
          .select()
          .from(users)
          .where(eq(users.email, credentials.email as string))
          .limit(1)
        if (!user) return null
        const geldig = await bcrypt.compare(
          credentials.password as string,
          user.wachtwoordHash
        )
        if (!geldig) return null
        return {
          id: user.id,
          name: user.naam,
          email: user.email,
          bedrijfNaam: user.bedrijfNaam,
        }
      },
    }),
  ],
  session: { strategy: 'jwt' },
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.id = user.id
        token.bedrijfNaam = (user as any).bedrijfNaam
      }
      return token
    },
    session({ session, token }) {
      session.user.id = token.id as string
      session.user.bedrijfNaam = token.bedrijfNaam as string
      return session
    },
  },
  pages: {
    signIn: '/login',
  },
})
