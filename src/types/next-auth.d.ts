import 'next-auth'
import type { DefaultSession } from 'next-auth'

declare module 'next-auth' {
  interface User {
    bedrijfNaam?: string
  }
  interface Session {
    user: {
      id: string
      bedrijfNaam: string
    } & DefaultSession['user']
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id?: string
    bedrijfNaam?: string
  }
}
