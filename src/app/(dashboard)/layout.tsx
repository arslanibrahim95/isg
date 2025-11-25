import { auth, signOut } from "@/lib/auth"
import { redirect } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Home, Package, Users, FileText, GraduationCap, Building2 } from "lucide-react"

import { cookies } from "next/headers"
import { prisma } from "@/lib/prisma"
import { CompanySwitcher } from "@/components/layout/company-switcher"

export default async function DashboardLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const session = await auth()
    if (!session) redirect("/login")

    // @ts-ignore
    const role = session.user?.role

    const cookieStore = await cookies()
    const currentCompanyId = cookieStore.get("companyId")?.value

    let companies: any[] = []
    if (role === "SUPER_ADMIN") {
        companies = await prisma.company.findMany({
            orderBy: { name: 'asc' }
        })
    }

    return (
        <div className="flex min-h-screen w-full flex-col bg-muted/40">
            <aside className="fixed inset-y-0 left-0 z-10 hidden w-14 flex-col border-r bg-background sm:flex">
                <nav className="flex flex-col items-center gap-4 px-2 py-4">
                    <Link
                        href="/dashboard"
                        className="group flex h-9 w-9 shrink-0 items-center justify-center gap-2 rounded-full bg-primary text-lg font-semibold text-primary-foreground md:h-8 md:w-8 md:text-base"
                    >
                        <Home className="h-4 w-4 transition-all group-hover:scale-110" />
                        <span className="sr-only">Dashboard</span>
                    </Link>
                    {role === "SUPER_ADMIN" && (
                        <Link
                            href="/dashboard/companies"
                            className="flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:text-foreground md:h-8 md:w-8"
                        >
                            <Building2 className="h-5 w-5" />
                            <span className="sr-only">Companies</span>
                        </Link>
                    )}
                    <Link
                        href="/dashboard/personnel"
                        className="flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:text-foreground md:h-8 md:w-8"
                    >
                        <Users className="h-5 w-5" />
                        <span className="sr-only">Personnel</span>
                    </Link>
                    <Link
                        href="/dashboard/documents"
                        className="flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:text-foreground md:h-8 md:w-8"
                    >
                        <FileText className="h-5 w-5" />
                        <span className="sr-only">Documents</span>
                    </Link>
                    <Link
                        href="/dashboard/trainings"
                        className="flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:text-foreground md:h-8 md:w-8"
                    >
                        <GraduationCap className="h-5 w-5" />
                        <span className="sr-only">Trainings</span>
                    </Link>
                    <Link
                        href="/dashboard/inventory"
                        className="flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:text-foreground md:h-8 md:w-8"
                    >
                        <Package className="h-5 w-5" />
                        <span className="sr-only">Inventory</span>
                    </Link>
                </nav>
            </aside>
            <div className="flex flex-col sm:gap-4 sm:py-4 sm:pl-14">
                <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-background px-4 sm:static sm:h-auto sm:border-0 sm:bg-transparent sm:px-6">
                    <div className="ml-auto flex items-center gap-2">
                        <CompanySwitcher
                            companies={companies}
                            currentCompanyId={currentCompanyId}
                            role={role}
                        />
                        <span className="text-sm text-muted-foreground">{session.user?.email}</span>
                        <form action={async () => {
                            'use server'
                            await signOut()
                        }}>
                            <Button variant="outline" size="sm">Sign Out</Button>
                        </form>
                    </div>
                </header>
                <main className="grid flex-1 items-start gap-4 p-4 sm:px-6 sm:py-0 md:gap-8">
                    {children}
                </main>
            </div>
        </div>
    )
}
