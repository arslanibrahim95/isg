'use client'

import { useEffect, useState, use } from "react"
import { Button } from "@/components/ui/button"
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
} from "@/components/ui/command"
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useRouter } from "next/navigation"
import { Check, ChevronsUpDown } from "lucide-react"
import { cn } from "@/lib/utils"

type Personnel = {
    id: string
    firstName: string
    lastName: string
    jobTitle: string | null
}

export default function InventoryAssignmentPage({ params }: { params: Promise<{ id: string }> }) {
    const { id: inventoryId } = use(params)
    const router = useRouter()
    const [personnel, setPersonnel] = useState<Personnel[]>([])
    const [selectedPersonnelId, setSelectedPersonnelId] = useState<string>("")
    const [assignedDate, setAssignedDate] = useState<string>(new Date().toISOString().split('T')[0])
    const [isLoading, setIsLoading] = useState(true)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [open, setOpen] = useState(false)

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

    async function handleAssign() {
        if (!selectedPersonnelId) return

        setIsSubmitting(true)
        try {
            const res = await fetch("/api/inventory/assign", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    inventoryId,
                    personnelId: selectedPersonnelId,
                    assignedDate,
                }),
            })

            if (res.ok) {
                alert("Inventory assigned successfully!")
                router.push("/dashboard/inventory")
            } else {
                alert("Failed to assign inventory")
            }
        } catch (error) {
            console.error("Error assigning inventory", error)
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold tracking-tight">Assign Inventory (Zimmet)</h2>
            </div>

            <div className="flex justify-center">
                <Card className="w-[500px]">
                    <CardHeader>
                        <CardTitle>Assignment Details</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2 flex flex-col">
                            <Label>Personnel</Label>
                            <Popover open={open} onOpenChange={setOpen}>
                                <PopoverTrigger asChild>
                                    <Button
                                        variant="outline"
                                        role="combobox"
                                        aria-expanded={open}
                                        className="justify-between"
                                    >
                                        {selectedPersonnelId
                                            ? personnel.find((p) => p.id === selectedPersonnelId)?.firstName + " " + personnel.find((p) => p.id === selectedPersonnelId)?.lastName
                                            : "Select personnel..."}
                                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                    </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-[400px] p-0">
                                    <Command>
                                        <CommandInput placeholder="Search personnel..." />
                                        <CommandList>
                                            <CommandEmpty>No personnel found.</CommandEmpty>
                                            <CommandGroup>
                                                {personnel.map((p) => (
                                                    <CommandItem
                                                        key={p.id}
                                                        value={p.firstName + " " + p.lastName}
                                                        onSelect={() => {
                                                            setSelectedPersonnelId(p.id)
                                                            setOpen(false)
                                                        }}
                                                    >
                                                        <Check
                                                            className={cn(
                                                                "mr-2 h-4 w-4",
                                                                selectedPersonnelId === p.id ? "opacity-100" : "opacity-0"
                                                            )}
                                                        />
                                                        {p.firstName} {p.lastName} ({p.jobTitle})
                                                    </CommandItem>
                                                ))}
                                            </CommandGroup>
                                        </CommandList>
                                    </Command>
                                </PopoverContent>
                            </Popover>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="date">Assigned Date</Label>
                            <Input
                                id="date"
                                type="date"
                                value={assignedDate}
                                onChange={(e) => setAssignedDate(e.target.value)}
                            />
                        </div>

                        <div className="pt-4">
                            <Button
                                className="w-full"
                                onClick={handleAssign}
                                disabled={!selectedPersonnelId || isSubmitting}
                            >
                                {isSubmitting ? 'Assigning...' : 'Assign Item'}
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
