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
import { Plus, Users, Calendar } from "lucide-react"
import Link from "next/link"

type Training = {
    id: string
    title: string
    date: string
    educator: string | null
    location: string | null
    status: string
    _count: {
        participants: number
    }
}

export default function TrainingsPage() {
    const [trainings, setTrainings] = useState<Training[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [isOpen, setIsOpen] = useState(false)
    const [formData, setFormData] = useState({
        title: "",
        date: new Date().toISOString().split('T')[0],
        educator: "",
        location: "",
        description: ""
    })

    useEffect(() => {
        fetchTrainings()
    }, [])

    async function fetchTrainings() {
        try {
            const res = await fetch("/api/trainings")
            if (res.ok) {
                const data = await res.json()
                setTrainings(data)
            }
        } catch (error) {
            console.error("Failed to fetch trainings", error)
        } finally {
            setIsLoading(false)
        }
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        try {
            const res = await fetch("/api/trainings", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData),
            })

            if (res.ok) {
                setIsOpen(false)
                setFormData({
                    title: "",
                    date: new Date().toISOString().split('T')[0],
                    educator: "",
                    location: "",
                    description: ""
                })
                fetchTrainings()
            }
        } catch (error) {
            console.error("Failed to create training", error)
        }
    }

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold tracking-tight">Training Sessions</h2>
                <Dialog open={isOpen} onOpenChange={setIsOpen}>
                    <DialogTrigger asChild>
                        <Button>
                            <Plus className="mr-2 h-4 w-4" /> New Training
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[425px]">
                        <form onSubmit={handleSubmit}>
                            <DialogHeader>
                                <DialogTitle>Create New Training Session</DialogTitle>
                                <DialogDescription>
                                    Schedule a new training session.
                                </DialogDescription>
                            </DialogHeader>
                            <div className="grid gap-4 py-4">
                                <div className="grid grid-cols-4 items-center gap-4">
                                    <Label htmlFor="title" className="text-right">Title</Label>
                                    <Input
                                        id="title"
                                        value={formData.title}
                                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                        className="col-span-3"
                                        required
                                    />
                                </div>
                                <div className="grid grid-cols-4 items-center gap-4">
                                    <Label htmlFor="date" className="text-right">Date</Label>
                                    <Input
                                        id="date"
                                        type="date"
                                        value={formData.date}
                                        onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                        className="col-span-3"
                                        required
                                    />
                                </div>
                                <div className="grid grid-cols-4 items-center gap-4">
                                    <Label htmlFor="educator" className="text-right">Educator</Label>
                                    <Input
                                        id="educator"
                                        value={formData.educator}
                                        onChange={(e) => setFormData({ ...formData, educator: e.target.value })}
                                        className="col-span-3"
                                    />
                                </div>
                                <div className="grid grid-cols-4 items-center gap-4">
                                    <Label htmlFor="location" className="text-right">Location</Label>
                                    <Input
                                        id="location"
                                        value={formData.location}
                                        onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                                        className="col-span-3"
                                    />
                                </div>
                            </div>
                            <DialogFooter>
                                <Button type="submit">Create Session</Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>

            <div className="rounded-md border">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Date</TableHead>
                            <TableHead>Title</TableHead>
                            <TableHead>Educator</TableHead>
                            <TableHead>Location</TableHead>
                            <TableHead>Participants</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {isLoading ? (
                            <TableRow>
                                <TableCell colSpan={7} className="text-center">Loading...</TableCell>
                            </TableRow>
                        ) : trainings.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={7} className="text-center">No trainings found.</TableCell>
                            </TableRow>
                        ) : (
                            trainings.map((t) => (
                                <TableRow key={t.id}>
                                    <TableCell>{new Date(t.date).toLocaleDateString()}</TableCell>
                                    <TableCell className="font-medium">{t.title}</TableCell>
                                    <TableCell>{t.educator || '-'}</TableCell>
                                    <TableCell>{t.location || '-'}</TableCell>
                                    <TableCell>{t._count.participants}</TableCell>
                                    <TableCell>{t.status}</TableCell>
                                    <TableCell className="text-right">
                                        <Link href={`/dashboard/trainings/${t.id}`}>
                                            <Button variant="outline" size="sm">
                                                View Details
                                            </Button>
                                        </Link>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>
        </div>
    )
}
