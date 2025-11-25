"use client"

import { useRouter } from "next/navigation"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { Company } from "@prisma/client"

interface CompanySwitcherProps {
    companies: Company[]
    currentCompanyId?: string
    role?: string
}

export function CompanySwitcher({ companies, currentCompanyId, role }: CompanySwitcherProps) {
    const router = useRouter()

    if (role !== "SUPER_ADMIN") return null

    const handleValueChange = (value: string) => {
        // Set cookie
        document.cookie = `companyId=${value}; path=/; max-age=31536000` // 1 year
        router.refresh()
    }

    return (
        <div className="mr-4">
            <Select value={currentCompanyId || ""} onValueChange={handleValueChange}>
                <SelectTrigger className="w-[200px]">
                    <SelectValue placeholder="Select Company" />
                </SelectTrigger>
                <SelectContent>
                    {companies.map((company) => (
                        <SelectItem key={company.id} value={company.id}>
                            {company.name}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
        </div>
    )
}
