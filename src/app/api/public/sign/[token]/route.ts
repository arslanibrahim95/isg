import { prisma } from "@/lib/prisma"
import { NextResponse } from "next/server"

export const dynamic = 'force-dynamic'

export async function GET(
    req: Request,
    { params }: { params: Promise<{ token: string }> }
) {
    const { token } = await params

    const participant = await prisma.trainingParticipant.findUnique({
        where: { signingToken: token },
        include: {
            training: true,
            personnel: true
        }
    })

    if (!participant) {
        return new NextResponse("Invalid Token", { status: 404 })
    }

    if (participant.status === 'Signed') {
        return NextResponse.json({ ...participant, alreadySigned: true })
    }

    return NextResponse.json(participant)
}
