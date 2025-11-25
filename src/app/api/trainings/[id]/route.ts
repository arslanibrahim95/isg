import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { NextResponse } from "next/server"

export const dynamic = 'force-dynamic'
import { z } from "zod"

export async function GET(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const session = await auth()
    if (!session?.user?.email) {
        return new NextResponse("Unauthorized", { status: 401 })
    }

    const { id } = await params

    const training = await prisma.training.findUnique({
        where: { id },
        include: {
            participants: {
                include: {
                    personnel: true
                }
            }
        }
    })

    if (!training) {
        return new NextResponse("Training not found", { status: 404 })
    }

    return NextResponse.json(training)
}

export async function PUT(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const session = await auth()
    if (!session?.user?.email) {
        return new NextResponse("Unauthorized", { status: 401 })
    }

    const { id } = await params
    const json = await req.json()

    try {
        const training = await prisma.training.update({
            where: { id },
            data: {
                title: json.title,
                date: json.date ? new Date(json.date) : undefined,
                educator: json.educator,
                location: json.location,
                description: json.description,
            }
        })
        return NextResponse.json(training)
    } catch (error) {
        return new NextResponse("Failed to update", { status: 500 })
    }
}

export async function DELETE(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const session = await auth()
    if (!session?.user?.email) {
        return new NextResponse("Unauthorized", { status: 401 })
    }

    const { id } = await params

    try {
        await prisma.training.delete({
            where: { id }
        })
        return new NextResponse(null, { status: 204 })
    } catch (error) {
        return new NextResponse("Failed to delete", { status: 500 })
    }
}
