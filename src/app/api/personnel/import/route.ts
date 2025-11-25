import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { ImportService } from "@/lib/import-service"
import { logAudit } from "@/lib/audit"
import { NextResponse, NextRequest } from "next/server"

export const dynamic = 'force-dynamic'

export async function POST(req: NextRequest) {
    const session = await auth()
    if (!session?.user?.email) {
        return new NextResponse("Unauthorized", { status: 401 })
    }

    // Get company context
    const headerCompanyId = req.headers.get('x-company-id')
    const cookieCompanyId = req.cookies.get('companyId')?.value
    const targetCompanyId = headerCompanyId || cookieCompanyId

    const user = await prisma.user.findUnique({
        where: { email: session.user.email },
        select: { id: true, companyId: true, role: true }
    })

    let companyId: string | null
    if (user?.role === 'SUPER_ADMIN' && targetCompanyId) {
        companyId = targetCompanyId
    } else {
        companyId = user?.companyId || null
    }

    if (!companyId) {
        return new NextResponse("Company context not found", { status: 400 })
    }

    try {
        // Parse form data
        const formData = await req.formData()
        const file = formData.get('file') as File

        if (!file) {
            return new NextResponse("No file uploaded", { status: 400 })
        }

        if (!file.name.endsWith('.xlsx') && !file.name.endsWith('.xls')) {
            return new NextResponse("Invalid file type. Please upload an Excel file.", { status: 400 })
        }

        // Convert file to buffer
        const arrayBuffer = await file.arrayBuffer()
        const buffer = Buffer.from(arrayBuffer)

        // Import using service
        const importService = new ImportService(prisma)
        const rows = importService.parseExcel(buffer)

        if (rows.length === 0) {
            return new NextResponse("No data found in the Excel file", { status: 400 })
        }

        const result = await importService.importPersonnel(companyId, rows)

        // Log audit
        if (user?.id) {
            await logAudit(
                "CREATE_USER", // Using as generic, ideally add IMPORT_PERSONNEL
                "Personnel",
                companyId,
                {
                    fileName: file.name,
                    imported: result.imported,
                    failed: result.failed,
                    totalRows: rows.length
                },
                user.id,
                companyId
            )
        }

        return NextResponse.json(result)

    } catch (error) {
        console.error("Import error:", error)
        return new NextResponse(
            error instanceof Error ? error.message : "Failed to import personnel data",
            { status: 500 }
        )
    }
}
