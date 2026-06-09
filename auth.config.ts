import type { NextAuthConfig } from 'next-auth'

const publicPaths = ['/', '/login', '/register']
const authPaths = ['/login', '/register']

export const authConfig = {
  pages: {
    signIn: '/login',
  },
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user
      const pathname = nextUrl.pathname

      const isPublic = publicPaths.some((p) => pathname === p)
      const isAuthPage = authPaths.some((p) => pathname.startsWith(p))
      const isDashboard = pathname.startsWith('/dashboard')
      const isApi = pathname.startsWith('/api')

      if (isApi) return true

      if (isDashboard) {
        if (isLoggedIn) return true
        return Response.redirect(new URL('/login', nextUrl))
      }

      if (isAuthPage && isLoggedIn) {
        return Response.redirect(new URL('/dashboard', nextUrl))
      }

      return true
    },
  },
  providers: [],
} satisfies NextAuthConfig
