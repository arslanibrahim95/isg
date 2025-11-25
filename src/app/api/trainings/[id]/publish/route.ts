import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { NextResponse } from "next/server"

export const dynamic = 'force-dynamic'
import { v4 as uuidv4 } from 'uuid'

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
        // Get all participants
        const participants = await prisma.trainingParticipant.findMany({
            where: { trainingId: id }
        })

        // Update each participant with a token
        // In a real app, we might send SMS/Email here
        const updates = participants.map(p =>
            prisma.trainingParticipant.update({
                where: { id: p.id },
                data: {
                    signingToken: uuidv4(),
                    status: 'Pending_Signature'
                }
            })
        )

        await prisma.$transaction(updates)

        // Update training status if needed, e.g. to "In Progress" or "Published"
        // For now we keep it simple

        return NextResponse.json({ success: true })
    } catch (error) {
        console.error("Failed to publish training", error)
        return new NextResponse("Internal Server Error", { status: 500 })
    }
}
