'use client'

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Plus } from "lucide-react"
import { PersonnelImportDialog } from "@/components/personnel/personnel-import-dialog"

type Personnel = {
    id: string
    firstName: string
    lastName: string
    jobTitle: string | null
    tcNo: string | null
    startDate: string | null
}

export default function PersonnelPage() {
    const [personnel, setPersonnel] = useState<Personnel[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [isOpen, setIsOpen] = useState(false)
    const [formData, setFormData] = useState({
        firstName: "",
        lastName: "",
        jobTitle: "",
        tcNo: "",
        email: ""
    })

    useEffect(() => {
        fetchPersonnel()
    }, [])

    async function fetchPersonnel() {
        try {
            const res = await fetch("/api/personnel")
            if (res.ok) {
                const data = await res.json()
                setPersonnel(data)
            }
        } catch (error) {
            console.error("Failed to fetch personnel", error)
        } finally {
            setIsLoading(false)
        }
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        try {
            const res = await fetch("/api/personnel", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData),
            })

            if (res.ok) {
                setIsOpen(false)
                setFormData({ firstName: "", lastName: "", jobTitle: "", tcNo: "", email: "" })
                fetchPersonnel()
            }
        } catch (error) {
            console.error("Failed to create personnel", error)
        }
    }

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold tracking-tight">Personnel Management</h2>
                <div className="flex gap-2">
                    <PersonnelImportDialog />
                    <Dialog open={isOpen} onOpenChange={setIsOpen}>
                        <DialogTrigger asChild>
                            <Button>
                                <Plus className="mr-2 h-4 w-4" /> Add Personnel
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="sm:max-w-[425px]">
                            <form onSubmit={handleSubmit}>
                                <DialogHeader>
                                    <DialogTitle>Add New Personnel</DialogTitle>
                                    <DialogDescription>
                                        Create a new personnel profile here. Click save when you're done.
                                    </DialogDescription>
                                </DialogHeader>
                                <div className="grid gap-4 py-4">
                                    <div className="grid grid-cols-4 items-center gap-4">
                                        <Label htmlFor="firstName" className="text-right">
                                            First Name
                                        </Label>
                                        <Input
                                            id="firstName"
                                            value={formData.firstName}
                                            onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                                            className="col-span-3"
                                            required
                                        />
                                    </div>
                                    <div className="grid grid-cols-4 items-center gap-4">
                                        <Label htmlFor="lastName" className="text-right">
                                            Last Name
                                        </Label>
                                        <Input
                                            id="lastName"
                                            value={formData.lastName}
                                            onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                                            className="col-span-3"
                                            required
                                        />
                                    </div>
                                    <div className="grid grid-cols-4 items-center gap-4">
                                        <Label htmlFor="jobTitle" className="text-right">
                                            Job Title
                                        </Label>
                                        <Input
                                            id="jobTitle"
                                            value={formData.jobTitle}
                                            onChange={(e) => setFormData({ ...formData, jobTitle: e.target.value })}
                                            className="col-span-3"
                                        />
                                    </div>
                                    <div className="grid grid-cols-4 items-center gap-4">
                                        <Label htmlFor="tcNo" className="text-right">
                                            TC No
                                        </Label>
                                        <Input
                                            id="tcNo"
                                            value={formData.tcNo}
                                            onChange={(e) => setFormData({ ...formData, tcNo: e.target.value })}
                                            className="col-span-3"
                                        />
                                    </div>
                                </div>
                                <DialogFooter>
                                    <Button type="submit">Save changes</Button>
                                </DialogFooter>
                            </form>
                        </DialogContent>
                    </Dialog>
                </div>
            </div>

            <div className="rounded-md border">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Name</TableHead>
                            <TableHead>Job Title</TableHead>
                            <TableHead>TC No</TableHead>
                            <TableHead>Start Date</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {isLoading ? (
                            <TableRow>
                                <TableCell colSpan={4} className="text-center">Loading...</TableCell>
                            </TableRow>
                        ) : personnel.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={4} className="text-center">No personnel found.</TableCell>
                            </TableRow>
                        ) : (
                            personnel.map((p) => (
                                <TableRow key={p.id}>
                                    <TableCell className="font-medium">{p.firstName} {p.lastName}</TableCell>
                                    <TableCell>{p.jobTitle}</TableCell>
                                    <TableCell>{p.tcNo}</TableCell>
                                    <TableCell>{p.startDate ? new Date(p.startDate).toLocaleDateString() : '-'}</TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>
        </div>
    )
}
