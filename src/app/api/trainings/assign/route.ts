import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { NextResponse, NextRequest } from "next/server"
import { z } from "zod"

const assignmentSchema = z.object({
    trainingId: z.string(),
    personnelIds: z.array(z.string()),
    completionDate: z.string().optional(), // ISO date
    expiryDate: z.string().optional(), // ISO date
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

        // Verify training belongs to company
        const training = await prisma.training.findUnique({
            where: { id: body.trainingId }
        })

        if (!training || training.companyId !== companyId) {
            return new NextResponse("Training not found or access denied", { status: 404 })
        }

        // Create assignments
        // We use a transaction to ensure all or nothing
        await prisma.$transaction(
            body.personnelIds.map((personnelId) =>
                prisma.trainingParticipant.create({
                    data: {
                        trainingId: body.trainingId,
                        personnelId: personnelId,
                        status: 'Registered'
                    }
                })
            )
        )

        return NextResponse.json({ success: true })
    } catch (error) {
        if (error instanceof z.ZodError) {
            return new NextResponse(JSON.stringify(error.issues), { status: 422 })
        }
        // Handle unique constraint violation (already assigned)
        return new NextResponse("Failed to assign. Some personnel might already be assigned.", { status: 500 })
    }
}
