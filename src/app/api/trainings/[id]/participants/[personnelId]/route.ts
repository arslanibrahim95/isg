import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { NextResponse } from "next/server"

export const dynamic = 'force-dynamic'

export async function DELETE(
    req: Request,
    { params }: { params: Promise<{ id: string; personnelId: string }> }
) {
    const session = await auth()
    if (!session?.user?.email) {
        return new NextResponse("Unauthorized", { status: 401 })
    }

    const { id, personnelId } = await params

    try {
        await prisma.trainingParticipant.deleteMany({
            where: {
                trainingId: id,
                personnelId: personnelId
            }
        })
        return new NextResponse(null, { status: 204 })
    } catch (error) {
        return new NextResponse("Failed to remove participant", { status: 500 })
    }
}
