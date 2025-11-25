import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { NextResponse, NextRequest } from "next/server"
import { z } from "zod"

const inventorySchema = z.object({
    name: z.string().min(2),
    type: z.string().min(2), // KKD, DEVICE, etc.
    serialNumber: z.string().optional(),
    description: z.string().optional(),
})

export async function GET(req: NextRequest) {
    const session = await auth()
    if (!session?.user?.email) {
        return new NextResponse("Unauthorized", { status: 401 })
    }

    let companyId: string | undefined | null
    const headerCompanyId = req.headers.get('x-company-id')
    const cookieCompanyId = req.cookies.get('companyId')?.value
    const targetCompanyId = headerCompanyId || cookieCompanyId

    const user = await prisma.user.findUnique({
        where: { email: session.user.email },
        select: { companyId: true, role: true }
    })

    if (user?.role === 'SUPER_ADMIN' && targetCompanyId) {
        companyId = targetCompanyId
    } else {
        companyId = user?.companyId
    }

    if (!companyId) {
        return new NextResponse("Company context not found", { status: 400 })
    }

    const inventory = await prisma.inventory.findMany({
        where: {
            companyId: companyId
        },
        orderBy: {
            createdAt: 'desc'
        }
    })

    return NextResponse.json(inventory)
}

export async function POST(req: NextRequest) {
    const session = await auth()
    if (!session?.user?.email) {
        return new NextResponse("Unauthorized", { status: 401 })
    }

    let companyId: string | undefined | null
    const headerCompanyId = req.headers.get('x-company-id')
    const cookieCompanyId = req.cookies.get('companyId')?.value
    const targetCompanyId = headerCompanyId || cookieCompanyId

    const user = await prisma.user.findUnique({
        where: { email: session.user.email },
        select: { companyId: true, role: true }
    })

    if (user?.role === 'SUPER_ADMIN' && targetCompanyId) {
        companyId = targetCompanyId
    } else {
        companyId = user?.companyId
    }

    if (!companyId) {
        return new NextResponse("Company context not found", { status: 400 })
    }

    try {
        const json = await req.json()
        const body = inventorySchema.parse(json)

        const item = await prisma.inventory.create({
            data: {
                companyId: companyId,
                name: body.name,
                type: body.type,
                serialNumber: body.serialNumber || null,
                description: body.description || null,
                status: 'Available'
            }
        })

        return NextResponse.json(item)
    } catch (error) {
        if (error instanceof z.ZodError) {
            return new NextResponse(JSON.stringify(error.issues), { status: 422 })
        }
        return new NextResponse(null, { status: 500 })
    }
}
