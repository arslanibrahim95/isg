import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { NextResponse } from "next/server"

export const dynamic = 'force-dynamic'
import { z } from "zod"

const companySchema = z.object({
    name: z.string().min(2),
    taxNumber: z.string().optional(),
    address: z.string().optional(),
    isActive: z.boolean().optional(),
})

export async function GET(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const session = await auth()
    if (!session?.user?.email) {
        return new NextResponse("Unauthorized", { status: 401 })
    }

    const { id } = await params

    const company = await prisma.company.findUnique({
        where: { id }
    })

    if (!company) {
        return new NextResponse("Company not found", { status: 404 })
    }

    return NextResponse.json(company)
}

export async function PUT(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const session = await auth()
    if (!session?.user?.email) {
        return new NextResponse("Unauthorized", { status: 401 })
    }

    const { id } = await params

    try {
        const json = await req.json()
        const body = companySchema.parse(json)

        const company = await prisma.company.update({
            where: { id },
            data: body
        })

        return NextResponse.json(company)
    } catch (error) {
        return new NextResponse("Failed to update", { status: 500 })
    }
}
