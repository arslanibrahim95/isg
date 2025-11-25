import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { NextResponse, NextRequest } from "next/server"
import { z } from "zod"

const assignmentSchema = z.object({
    inventoryId: z.string(),
    personnelId: z.string(),
    assignedDate: z.string().optional(), // ISO date
})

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
        const body = assignmentSchema.parse(json)

        // Verify inventory belongs to company
        const inventory = await prisma.inventory.findFirst({
            where: {
                id: body.inventoryId,
                companyId: companyId
            }
        })

        if (!inventory) {
            return new NextResponse("Inventory not found", { status: 404 })
        }

        // Create assignment
        const assignment = await prisma.inventoryAssignment.create({
            data: {
                inventoryId: body.inventoryId,
                personnelId: body.personnelId,
                assignedDate: body.assignedDate ? new Date(body.assignedDate) : new Date(),
                status: 'ASSIGNED'
            }
        })

        return NextResponse.json(assignment)
    } catch (error) {
        console.error(error)
        if (error instanceof z.ZodError) {
            return new NextResponse(JSON.stringify(error.issues), { status: 422 })
        }
        return new NextResponse("Internal Server Error", { status: 500 })
    }
}
