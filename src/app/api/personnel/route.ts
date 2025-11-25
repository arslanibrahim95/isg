import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { NextResponse, NextRequest } from "next/server"
import { z } from "zod"

const personnelSchema = z.object({
    firstName: z.string().min(2),
    lastName: z.string().min(2),
    email: z.string().email().optional().or(z.literal('')),
    tcNo: z.string().length(11).optional().or(z.literal('')),
    jobTitle: z.string().optional(),
    startDate: z.string().optional(), // ISO date string
    bloodType: z.string().optional(),
})

import { withTenant } from "@/lib/prisma-tenant"
import { logAudit } from "@/lib/audit"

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

    // Use Tenant Middleware
    const tenantPrisma = withTenant(prisma, companyId)

    const personnel = await tenantPrisma.personnel.findMany({
        orderBy: {
            createdAt: 'desc'
        }
    })

    return NextResponse.json(personnel)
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
        select: { id: true, companyId: true, role: true }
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
        const body = personnelSchema.parse(json)

        // Use Tenant Middleware
        const tenantPrisma = withTenant(prisma, companyId)

        const personnel = await tenantPrisma.personnel.create({
            data: {
                companyId: companyId, // Satisfy TS, middleware will enforce/overwrite
                firstName: body.firstName,
                lastName: body.lastName,
                tcNo: body.tcNo || null,
                jobTitle: body.jobTitle || null,
                startDate: body.startDate ? new Date(body.startDate) : null,
                bloodType: body.bloodType || null,
            }
        })

        // Log Audit
        if (user?.id) {
            await logAudit(
                "CREATE_USER", // Using CREATE_USER as generic for personnel creation for now, or add CREATE_PERSONNEL to types
                "Personnel",
                personnel.id,
                { name: `${personnel.firstName} ${personnel.lastName}` },
                user.id,
                companyId
            )
        }

        return NextResponse.json(personnel)
    } catch (error) {
        if (error instanceof z.ZodError) {
            return new NextResponse(JSON.stringify(error.issues), { status: 422 })
        }
        console.error(error)
        return new NextResponse(null, { status: 500 })
    }
}
