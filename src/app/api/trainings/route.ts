import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { NextResponse, NextRequest } from "next/server"
import { z } from "zod"

const trainingSchema = z.object({
    title: z.string().min(2),
    date: z.string(), // ISO date
    educator: z.string().optional(),
    location: z.string().optional(),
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

    const trainings = await prisma.training.findMany({
        where: {
            companyId: companyId
        },
        include: {
            _count: {
                select: { participants: true }
            }
        },
        orderBy: {
            createdAt: 'desc'
        }
    })

    return NextResponse.json(trainings)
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
        const body = trainingSchema.parse(json)

        const training = await prisma.training.create({
            data: {
                companyId: companyId,
                title: body.title,
                date: new Date(body.date),
                educator: body.educator || null,
                location: body.location || null,
                description: body.description || null,
            }
        })

        return NextResponse.json(training)
    } catch (error) {
        if (error instanceof z.ZodError) {
            return new NextResponse(JSON.stringify(error.issues), { status: 422 })
        }
        return new NextResponse(null, { status: 500 })
    }
}
