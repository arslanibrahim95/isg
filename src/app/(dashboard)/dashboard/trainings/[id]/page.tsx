'use client'

import { useEffect, useState, use } from "react"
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
import { Checkbox } from "@/components/ui/checkbox"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Plus, Trash2, FileDown, Send, Link as LinkIcon } from "lucide-react"
import { PDFDownloadLink } from '@react-pdf/renderer'
import { TrainingPdfDocument } from '@/components/pdf/TrainingPdfDocument'

type Personnel = {
    id: string
    firstName: string
    lastName: string
    jobTitle: string | null
    tcNo: string | null
}

type Participant = {
    id: string
    personnelId: string
    status: string
    signingToken: string | null
    personnel: Personnel
}

type Training = {
    id: string
    title: string
    date: string
    educator: string | null
    location: string | null
    description: string | null
    status: string
    participants: Participant[]
}

export default function TrainingDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params)
    const [training, setTraining] = useState<Training | null>(null)
    const [allPersonnel, setAllPersonnel] = useState<Personnel[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [isAddOpen, setIsAddOpen] = useState(false)
    const [selectedPersonnel, setSelectedPersonnel] = useState<string[]>([])

    useEffect(() => {
        fetchTraining()
        fetchPersonnel()
    }, [])

    async function fetchTraining() {
        try {
            const res = await fetch(`/api/trainings/${id}`)
            if (res.ok) {
                const data = await res.json()
                setTraining(data)
            }
        } catch (error) {
            console.error("Failed to fetch training", error)
        } finally {
            setIsLoading(false)
        }
    }

    async function fetchPersonnel() {
        try {
            const res = await fetch("/api/personnel")
            if (res.ok) {
                const data = await res.json()
                setAllPersonnel(data)
            }
        } catch (error) {
            console.error("Failed to fetch personnel", error)
        }
    }

    async function handleAddParticipants() {
        try {
            const res = await fetch(`/api/trainings/${id}/participants`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ personnelIds: selectedPersonnel }),
            })

            if (res.ok) {
                setIsAddOpen(false)
                setSelectedPersonnel([])
                fetchTraining()
            }
        } catch (error) {
            console.error("Failed to add participants", error)
        }
    }

    async function handleRemoveParticipant(personnelId: string) {
        if (!confirm("Are you sure you want to remove this participant?")) return

        try {
            const res = await fetch(`/api/trainings/${id}/participants/${personnelId}`, {
                method: "DELETE",
            })

            if (res.ok) {
                fetchTraining()
            }
        } catch (error) {
            console.error("Failed to remove participant", error)
        }
    }

    async function handlePublish() {
        if (!confirm("This will generate signing links for all participants. Continue?")) return

        try {
            const res = await fetch(`/api/trainings/${id}/publish`, { method: "POST" })
            if (res.ok) {
                fetchTraining()
            }
        } catch (error) {
            console.error("Failed to publish", error)
        }
    }

    if (isLoading) return <div>Loading...</div>
    if (!training) return <div>Training not found</div>

    // Filter out personnel already in the training
    const availablePersonnel = allPersonnel.filter(
        p => !training.participants.some(tp => tp.personnelId === p.id)
    )

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight">{training.title}</h2>
                    <p className="text-muted-foreground">
                        {new Date(training.date).toLocaleDateString()} • {training.educator || 'No Educator'} • {training.location || 'No Location'}
                    </p>
                </div>
                <div className="flex gap-2">
                    <Button variant="outline" onClick={handlePublish}>
                        <Send className="mr-2 h-4 w-4" /> Start Signing
                    </Button>
                    <PDFDownloadLink
                        document={<TrainingPdfDocument training={training} />}
                        fileName={`Egitim_Katilim_Formu_${new Date(training.date).toISOString().split('T')[0]}.pdf`}
                    >
                        {/* @ts-ignore */}
                        {({ blob, url, loading, error }) => (
                            <Button variant="outline" disabled={loading}>
                                <FileDown className="mr-2 h-4 w-4" />
                                {loading ? 'Generating PDF...' : 'Download Form'}
                            </Button>
                        )}
                    </PDFDownloadLink>
                    <span className={`px-3 py-1 rounded-full text-sm font-medium flex items-center ${training.status === 'Completed' ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'}`}>
                        {training.status}
                    </span>
                </div>
            </div>

            <Tabs defaultValue="participants" className="w-full">
                <TabsList>
                    <TabsTrigger value="participants">Participants ({training.participants.length})</TabsTrigger>
                    <TabsTrigger value="details">Details</TabsTrigger>
                </TabsList>

                <TabsContent value="participants" className="space-y-4">
                    <div className="flex justify-end">
                        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
                            <DialogTrigger asChild>
                                <Button>
                                    <Plus className="mr-2 h-4 w-4" /> Add Participants
                                </Button>
                            </DialogTrigger>
                            <DialogContent className="sm:max-w-[500px]">
                                <DialogHeader>
                                    <DialogTitle>Add Participants</DialogTitle>
                                    <DialogDescription>
                                        Select personnel to add to this training session.
                                    </DialogDescription>
                                </DialogHeader>
                                <div className="max-h-[300px] overflow-y-auto border rounded-md p-2">
                                    {availablePersonnel.length === 0 ? (
                                        <p className="text-center text-muted-foreground py-4">No available personnel to add.</p>
                                    ) : (
                                        availablePersonnel.map(p => (
                                            <div key={p.id} className="flex items-center space-x-2 py-2 border-b last:border-0">
                                                <Checkbox
                                                    id={`p-${p.id}`}
                                                    checked={selectedPersonnel.includes(p.id)}
                                                    onCheckedChange={(checked) => {
                                                        if (checked) setSelectedPersonnel([...selectedPersonnel, p.id])
                                                        else setSelectedPersonnel(selectedPersonnel.filter(id => id !== p.id))
                                                    }}
                                                />
                                                <label
                                                    htmlFor={`p-${p.id}`}
                                                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer flex-1"
                                                >
                                                    {p.firstName} {p.lastName} <span className="text-muted-foreground">({p.jobTitle})</span>
                                                </label>
                                            </div>
                                        ))
                                    )}
                                </div>
                                <DialogFooter>
                                    <Button onClick={handleAddParticipants} disabled={selectedPersonnel.length === 0}>
                                        Add Selected ({selectedPersonnel.length})
                                    </Button>
                                </DialogFooter>
                            </DialogContent>
                        </Dialog>
                    </div>

                    <div className="rounded-md border">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Name</TableHead>
                                    <TableHead>Job Title</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Signing Link</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {training.participants.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={5} className="text-center">No participants added yet.</TableCell>
                                    </TableRow>
                                ) : (
                                    training.participants.map((tp) => (
                                        <TableRow key={tp.id}>
                                            <TableCell className="font-medium">{tp.personnel.firstName} {tp.personnel.lastName}</TableCell>
                                            <TableCell>{tp.personnel.jobTitle}</TableCell>
                                            <TableCell>
                                                <span className={`px-2 py-1 rounded-full text-xs ${tp.status === 'Signed' ? 'bg-green-100 text-green-800' :
                                                    tp.status === 'Pending_Signature' ? 'bg-yellow-100 text-yellow-800' : 'bg-gray-100'
                                                    }`}>
                                                    {tp.status}
                                                </span>
                                            </TableCell>
                                            <TableCell>
                                                {tp.signingToken ? (
                                                    <a
                                                        href={`/sign-document/${tp.signingToken}`}
                                                        target="_blank"
                                                        className="text-blue-600 hover:underline flex items-center gap-1 text-xs"
                                                    >
                                                        <LinkIcon className="h-3 w-3" /> Open Link
                                                    </a>
                                                ) : '-'}
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="text-red-500 hover:text-red-700 hover:bg-red-50"
                                                    onClick={() => handleRemoveParticipant(tp.personnelId)}
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </div>
                </TabsContent>

                <TabsContent value="details">
                    <Card>
                        <CardHeader>
                            <CardTitle>Training Information</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <h4 className="font-semibold">Title</h4>
                                    <p>{training.title}</p>
                                </div>
                                <div>
                                    <h4 className="font-semibold">Date</h4>
                                    <p>{new Date(training.date).toLocaleDateString()}</p>
                                </div>
                                <div>
                                    <h4 className="font-semibold">Educator</h4>
                                    <p>{training.educator || '-'}</p>
                                </div>
                                <div>
                                    <h4 className="font-semibold">Location</h4>
                                    <p>{training.location || '-'}</p>
                                </div>
                                <div className="col-span-2">
                                    <h4 className="font-semibold">Description</h4>
                                    <p>{training.description || '-'}</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    )
}
