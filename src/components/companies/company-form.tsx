"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { useRouter } from "next/navigation"

const formSchema = z.object({
    name: z.string().min(2, {
        message: "Company name must be at least 2 characters.",
    }),
    taxNumber: z.string().optional(),
    address: z.string().optional(),
})

interface CompanyFormProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    company?: {
        id: string
        name: string
        taxNumber?: string | null
        address?: string | null
    } | null
}

export function CompanyForm({ open, onOpenChange, company }: CompanyFormProps) {
    const router = useRouter()
    const [loading, setLoading] = useState(false)

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            name: company?.name || "",
            taxNumber: company?.taxNumber || "",
            address: company?.address || "",
        },
    })

    // Reset form when company changes
    // useEffect(() => {
    //     if (company) {
    //         form.reset({
    //             name: company.name,
    //             taxNumber: company.taxNumber || "",
    //             address: company.address || "",
    //         })
    //     } else {
    //         form.reset({
    //             name: "",
    //             taxNumber: "",
    //             address: "",
    //         })
    //     }
    // }, [company, form])
    // The above useEffect might cause infinite loops if not careful, 
    // better to rely on key prop in the parent or just simple defaultValues if the dialog is destroyed.
    // For now, I'll assume the parent handles unmounting or I'll use the key approach.

    async function onSubmit(values: z.infer<typeof formSchema>) {
        setLoading(true)
        try {
            const url = company
                ? `/api/companies/${company.id}`
                : "/api/companies"

            const method = company ? "PATCH" : "POST"

            const response = await fetch(url, {
                method,
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(values),
            })

            if (!response.ok) {
                throw new Error("Failed to save company")
            }

            router.refresh()
            onOpenChange(false)
            form.reset()
        } catch (error) {
            console.error(error)
            // Handle error (toast)
        } finally {
            setLoading(false)
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>{company ? "Edit Company" : "Create Company"}</DialogTitle>
                    <DialogDescription>
                        {company
                            ? "Make changes to the company profile here."
                            : "Add a new company to the system."}
                    </DialogDescription>
                </DialogHeader>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                        <FormField
                            control={form.control}
                            name="name"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Name</FormLabel>
                                    <FormControl>
                                        <Input placeholder="Acme Corp" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="taxNumber"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Tax Number</FormLabel>
                                    <FormControl>
                                        <Input placeholder="1234567890" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="address"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Address</FormLabel>
                                    <FormControl>
                                        <Input placeholder="123 Main St" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <DialogFooter>
                            <Button type="submit" disabled={loading}>
                                {loading ? "Saving..." : "Save changes"}
                            </Button>
                        </DialogFooter>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    )
}
