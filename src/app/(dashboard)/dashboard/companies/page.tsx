import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { redirect } from "next/navigation"
import { CompanyList } from "@/components/companies/company-list"

export default async function CompaniesPage() {
    const session = await auth()

    if (!session?.user) {
        redirect("/login")
    }

    // @ts-ignore
    const role = session.user.role

    if (role !== "SUPER_ADMIN") {
        return (
            <div className="flex h-[50vh] items-center justify-center">
                <div className="text-center">
                    <h1 className="text-2xl font-bold text-red-600">Access Denied</h1>
                    <p className="text-muted-foreground">You do not have permission to view this page.</p>
                </div>
            </div>
        )
    }

    const companies = await prisma.company.findMany({
        orderBy: { createdAt: 'desc' }
    })

    return <CompanyList companies={companies} />
}
