import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { NextResponse } from "next/server"
import { z } from "zod"

const companySchema = z.object({
    name: z.string().min(2),
    taxNumber: z.string().optional(),
    address: z.string().optional(),
    isActive: z.boolean().default(true),
})

export async function GET(req: Request) {
    const session = await auth()
    // In a real app, check for SUPER_ADMIN role
    if (!session?.user?.email) {
        return new NextResponse("Unauthorized", { status: 401 })
    }

    const companies = await prisma.company.findMany({
        orderBy: { createdAt: 'desc' }
    })

    return NextResponse.json(companies)
}

export async function POST(req: Request) {
    const session = await auth()
    // In a real app, check for SUPER_ADMIN role
    if (!session?.user?.email) {
        return new NextResponse("Unauthorized", { status: 401 })
    }

    try {
        const json = await req.json()
        const body = companySchema.parse(json)

        const company = await prisma.company.create({
            data: body
        })

        return NextResponse.json(company)
    } catch (error) {
        if (error instanceof z.ZodError) {
            return new NextResponse(JSON.stringify(error.issues), { status: 422 })
        }
        return new NextResponse("Internal Server Error", { status: 500 })
    }
}
