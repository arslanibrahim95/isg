import type { NextAuthConfig } from "next-auth"

export const authConfig = {
    pages: {
        signIn: '/login',
    },
    callbacks: {
        authorized({ auth, request: { nextUrl } }) {
            const isLoggedIn = !!auth?.user
            // Protect dashboard and root
            const isProtected = nextUrl.pathname.startsWith('/dashboard') || nextUrl.pathname === '/'

            if (isProtected) {
                if (isLoggedIn) return true
                return false // Redirect unauthenticated users to login page
            } else if (isLoggedIn && nextUrl.pathname === '/login') {
                return Response.redirect(new URL('/dashboard', nextUrl))
            }
            return true
        },
        async session({ session, token }) {
            if (token.sub && session.user) {
                // @ts-ignore
                session.user.id = token.sub
                // @ts-ignore
                session.user.companyId = token.companyId
            }
            return session
        },
        async jwt({ token, user }) {
            if (user) {
                // @ts-ignore
                token.companyId = user.companyId
            }
            return token
        }
    },
    providers: [],
} satisfies NextAuthConfig
