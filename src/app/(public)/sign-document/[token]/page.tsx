'use client'

import { useEffect, useState, use } from "react"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { CheckCircle2, AlertCircle } from "lucide-react"

type SigningData = {
    training: {
        title: string
        date: string
        educator: string | null
        location: string | null
        description: string | null
    }
    personnel: {
        firstName: string
        lastName: string
        tcNo: string | null
    }
    status: string
    alreadySigned?: boolean
}

export default function SigningPage({ params }: { params: Promise<{ token: string }> }) {
    const { token } = use(params)
    const [data, setData] = useState<SigningData | null>(null)
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState("")
    const [isChecked, setIsChecked] = useState(false)
    const [isSuccess, setIsSuccess] = useState(false)

    useEffect(() => {
        fetchData()
    }, [])

    async function fetchData() {
        try {
            const res = await fetch(`/api/public/sign/${token}`)
            if (res.ok) {
                const json = await res.json()
                setData(json)
                if (json.alreadySigned || json.status === 'Signed') {
                    setIsSuccess(true)
                }
            } else {
                setError("Invalid or expired link.")
            }
        } catch (e) {
            setError("Failed to load data.")
        } finally {
            setIsLoading(false)
        }
    }

    async function handleSign() {
        try {
            setIsLoading(true)
            const res = await fetch(`/api/public/sign/${token}/confirm`, {
                method: "POST"
            })

            if (res.ok) {
                setIsSuccess(true)
            } else {
                setError("Failed to sign. Please try again.")
            }
        } catch (e) {
            setError("An error occurred.")
        } finally {
            setIsLoading(false)
        }
    }

    if (isLoading) return <div className="flex h-screen items-center justify-center">Loading...</div>

    if (error) return (
        <div className="flex h-screen items-center justify-center p-4">
            <Card className="w-full max-w-md border-red-200 bg-red-50">
                <CardHeader>
                    <CardTitle className="text-red-700 flex items-center gap-2">
                        <AlertCircle /> Error
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-red-600">{error}</p>
                </CardContent>
            </Card>
        </div>
    )

    if (isSuccess) return (
        <div className="flex h-screen items-center justify-center p-4 bg-green-50">
            <Card className="w-full max-w-md border-green-200 shadow-lg">
                <CardHeader className="text-center">
                    <div className="mx-auto bg-green-100 p-3 rounded-full w-fit mb-4">
                        <CheckCircle2 className="h-10 w-10 text-green-600" />
                    </div>
                    <CardTitle className="text-green-800">İşlem Başarılı</CardTitle>
                </CardHeader>
                <CardContent className="text-center text-green-700">
                    <p>Katılımınız başarıyla onaylanmıştır.</p>
                    <p className="text-sm mt-2 text-green-600">Teşekkür ederiz.</p>
                </CardContent>
            </Card>
        </div>
    )

    return (
        <div className="min-h-screen bg-gray-50 p-4 flex items-center justify-center">
            <Card className="w-full max-w-md shadow-lg">
                <CardHeader className="border-b bg-white">
                    <CardTitle className="text-xl text-center text-primary">İSG Katılım Onayı</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6 pt-6">
                    {/* Training Summary */}
                    <div className="bg-blue-50 p-4 rounded-lg space-y-2 text-sm">
                        <div className="flex justify-between">
                            <span className="text-blue-600 font-medium">Eğitim:</span>
                            <span className="font-semibold text-right">{data?.training.title}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-blue-600 font-medium">Tarih:</span>
                            <span>{new Date(data!.training.date).toLocaleDateString()}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-blue-600 font-medium">Eğitimci:</span>
                            <span>{data?.training.educator || '-'}</span>
                        </div>
                    </div>

                    {/* Personnel Info */}
                    <div className="text-sm text-center text-muted-foreground">
                        Sayın <strong>{data?.personnel.firstName} {data?.personnel.lastName}</strong>,
                        <br />
                        Lütfen aşağıdaki beyanı onaylayınız.
                    </div>

                    {/* Declaration */}
                    <div className="flex items-start space-x-3 p-4 border rounded-md bg-white">
                        <Checkbox
                            id="declaration"
                            checked={isChecked}
                            onCheckedChange={(c) => setIsChecked(c as boolean)}
                        />
                        <label
                            htmlFor="declaration"
                            className="text-sm leading-tight cursor-pointer"
                        >
                            Yukarıda detayları verilen İş Sağlığı ve Güvenliği eğitimine katıldığımı, konuları anladığımı ve kurallara uyacağımı beyan ederim.
                        </label>
                    </div>
                </CardContent>
                <CardFooter className="bg-gray-50 border-t p-6">
                    <Button
                        className="w-full text-lg py-6"
                        size="lg"
                        disabled={!isChecked || isLoading}
                        onClick={handleSign}
                    >
                        {isLoading ? 'İşleniyor...' : 'Onayla ve İmzala'}
                    </Button>
                </CardFooter>
            </Card>
        </div>
    )
}
