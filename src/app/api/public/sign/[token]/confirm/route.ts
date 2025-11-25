import { prisma } from "@/lib/prisma"
import { NextResponse } from "next/server"

export const dynamic = 'force-dynamic'

export async function POST(
    req: Request,
    { params }: { params: Promise<{ token: string }> }
) {
    const { token } = await params

    // Get IP and User Agent
    const ip = req.headers.get('x-forwarded-for') || 'unknown'
    const userAgent = req.headers.get('user-agent') || 'unknown'

    try {
        const participant = await prisma.trainingParticipant.update({
            where: { signingToken: token },
            data: {
                status: 'Signed',
                signedAt: new Date(),
                ipAddress: ip,
                deviceInfo: userAgent
            }
        })

        return NextResponse.json({ success: true })
    } catch (error) {
        return new NextResponse("Failed to sign", { status: 500 })
    }
}
