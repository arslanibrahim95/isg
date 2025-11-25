import { prisma } from "@/lib/prisma"
import { NextResponse } from "next/server"
import { z } from "zod"
import bcrypt from "bcryptjs"
import { logAudit } from "@/lib/audit"

export const dynamic = 'force-dynamic'

const registerCompanySchema = z.object({
    companyName: z.string().min(2),
    taxNumber: z.string().optional(),
    adminEmail: z.string().email(),
    adminPassword: z.string().min(6),
})

export async function POST(req: Request) {
    try {
        const json = await req.json()
        const body = registerCompanySchema.parse(json)

        // Check if user already exists
        const existingUser = await prisma.user.findUnique({
            where: { email: body.adminEmail }
        })

        if (existingUser) {
            return new NextResponse("User already exists", { status: 400 })
        }

        // Create Company and User in a transaction
        const result = await prisma.$transaction(async (tx) => {
            const company = await tx.company.create({
                data: {
                    name: body.companyName,
                    taxNumber: body.taxNumber,
                }
            })

            const passwordHash = await bcrypt.hash(body.adminPassword, 10)

            const user = await tx.user.create({
                data: {
                    email: body.adminEmail,
                    passwordHash,
                    role: 'COMPANY_ADMIN',
                    companyId: company.id
                }
            })

            return { company, user }
        })

        // Log Audit
        await logAudit(
            "CREATE_COMPANY",
            "Company",
            result.company.id,
            { name: result.company.name },
            result.user.id,
            result.company.id
        )

        await logAudit(
            "CREATE_USER",
            "User",
            result.user.id,
            { email: result.user.email, role: "COMPANY_ADMIN" },
            result.user.id,
            result.company.id
        )

        return NextResponse.json({
            success: true,
            companyId: result.company.id,
            userId: result.user.id
        })

    } catch (error) {
        if (error instanceof z.ZodError) {
            return new NextResponse(JSON.stringify(error.issues), { status: 422 })
        }
        console.error("Registration error:", error)
        return new NextResponse("Internal Server Error", { status: 500 })
    }
}
