"use client"

import { useState } from "react"
import { Company } from "@prisma/client"
import { Plus, Pencil, Building2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { CompanyForm } from "./company-form"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

interface CompanyListProps {
    companies: Company[]
}

export function CompanyList({ companies }: CompanyListProps) {
    const [isCreateOpen, setIsCreateOpen] = useState(false)
    const [editingCompany, setEditingCompany] = useState<Company | null>(null)

    const handleEdit = (company: Company) => {
        setEditingCompany(company)
    }

    const handleCreate = () => {
        setEditingCompany(null)
        setIsCreateOpen(true)
    }

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <h2 className="text-3xl font-bold tracking-tight">Companies</h2>
                <Button onClick={handleCreate}>
                    <Plus className="mr-2 h-4 w-4" />
                    Add Company
                </Button>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>All Companies</CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Name</TableHead>
                                <TableHead>Tax Number</TableHead>
                                <TableHead>Address</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {companies.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={5} className="h-24 text-center">
                                        No companies found.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                companies.map((company) => (
                                    <TableRow key={company.id}>
                                        <TableCell className="font-medium">
                                            <div className="flex items-center gap-2">
                                                <Building2 className="h-4 w-4 text-muted-foreground" />
                                                {company.name}
                                            </div>
                                        </TableCell>
                                        <TableCell>{company.taxNumber || "-"}</TableCell>
                                        <TableCell>{company.address || "-"}</TableCell>
                                        <TableCell>
                                            <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${company.isActive ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                                                }`}>
                                                {company.isActive ? "Active" : "Inactive"}
                                            </span>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                onClick={() => handleEdit(company)}
                                            >
                                                <Pencil className="h-4 w-4" />
                                                <span className="sr-only">Edit</span>
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            <CompanyForm
                open={isCreateOpen || !!editingCompany}
                onOpenChange={(open) => {
                    if (!open) {
                        setIsCreateOpen(false)
                        setEditingCompany(null)
                    }
                }}
                company={editingCompany}
            />
        </div>
    )
}
