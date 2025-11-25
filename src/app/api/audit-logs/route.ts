import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { NextResponse } from "next/server"

export const dynamic = 'force-dynamic'

export async function GET(req: Request) {
    const session = await auth()
    if (!session?.user?.email) {
        return new NextResponse("Unauthorized", { status: 401 })
    }

    // Check if user is Super Admin
    const user = await prisma.user.findUnique({
        where: { email: session.user.email },
        select: { role: true, companyId: true }
    })

    if (user?.role !== 'SUPER_ADMIN') {
        return new NextResponse("Forbidden", { status: 403 })
    }

    // Fetch logs
    // Optional: Add filtering by companyId, action, date via query params
    const logs = await prisma.auditLog.findMany({
        orderBy: { createdAt: 'desc' },
        take: 100,
        include: {
            user: {
                select: { email: true }
            },
            company: {
                select: { name: true }
            }
        }
    })

    return NextResponse.json(logs)
}
