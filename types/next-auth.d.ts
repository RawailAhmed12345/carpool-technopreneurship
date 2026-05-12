import type { DefaultSession } from 'next-auth'

declare module 'next-auth' {
  interface Session {
    user: DefaultSession['user'] & {
      id: string
      userType: string
    }
  }

  interface User {
    userType?: string
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id?: string
    userType?: string
  }
}
