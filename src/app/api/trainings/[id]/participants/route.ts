import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { NextResponse } from "next/server"

export const dynamic = 'force-dynamic'
import { z } from "zod"

const addParticipantsSchema = z.object({
    personnelIds: z.array(z.string()),
})

export async function POST(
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
        const body = addParticipantsSchema.parse(json)

        // Use createMany if supported (Postgres supports it) or transaction
        // We use transaction to ignore duplicates if needed, or createMany with skipDuplicates

        // Prisma createMany with skipDuplicates is the best approach here
        await prisma.trainingParticipant.createMany({
            data: body.personnelIds.map(pid => ({
                trainingId: id,
                personnelId: pid,
                status: 'Registered'
            })),
            skipDuplicates: true
        })

        return NextResponse.json({ success: true })
    } catch (error) {
        if (error instanceof z.ZodError) {
            return new NextResponse(JSON.stringify(error.issues), { status: 422 })
        }
        return new NextResponse("Internal Server Error", { status: 500 })
    }
}

export async function DELETE(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    // This file handles /api/trainings/[id]/participants
    // DELETE usually requires identifying the resource. 
    // We can accept personnelId in body or query param for this route, OR create a separate route.
    // Let's use Query Param for simplicity or Body. Standard REST would be /api/trainings/[id]/participants/[personnelId]
    // But since we are in this file, let's check if we can handle it.
    // Next.js App Router dynamic routes are file based.
    // So we need /api/trainings/[id]/participants/[personnelId]/route.ts for DELETE specific participant
    return new NextResponse("Method not allowed", { status: 405 })
}
