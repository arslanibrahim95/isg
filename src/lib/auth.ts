import NextAuth from "next-auth"
import { authConfig } from "./auth.config"
import Credentials from "next-auth/providers/credentials"
import { z } from "zod"
import { prisma } from "@/lib/prisma"
import bcrypt from "bcryptjs"

const signInSchema = z.object({
    email: z.string().email(),
    password: z.string().min(6),
})

export const { handlers, signIn, signOut, auth } = NextAuth({
    ...authConfig,
    providers: [
        Credentials({
            credentials: {
                email: { label: "Email", type: "email" },
                password: { label: "Password", type: "password" },
            },
            authorize: async (credentials) => {
                const parsedCredentials = signInSchema.safeParse(credentials)

                if (parsedCredentials.success) {
                    const { email, password } = parsedCredentials.data

                    try {
                        const user = await prisma.user.findUnique({ where: { email } })

                        if (!user) return null
                        if (!user.passwordHash) return null

                        const passwordsMatch = await bcrypt.compare(password, user.passwordHash)

                        if (passwordsMatch) return user
                    } catch (error) {
                        console.error("Auth error:", error)
                        return null
                    }
                }

                return null
            },
        }),
    ],
})
