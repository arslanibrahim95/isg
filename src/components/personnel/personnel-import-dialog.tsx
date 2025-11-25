"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { Upload, Download, FileSpreadsheet, CheckCircle2, XCircle, AlertCircle } from "lucide-react"
import { useRouter } from "next/navigation"

interface ImportResult {
    imported: number
    failed: number
    errors: Array<{ row: number; message: string; data?: any }>
}

export function PersonnelImportDialog() {
    const [open, setOpen] = useState(false)
    const [file, setFile] = useState<File | null>(null)
    const [uploading, setUploading] = useState(false)
    const [result, setResult] = useState<ImportResult | null>(null)
    const router = useRouter()

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0])
            setResult(null)
        }
    }

    const handleUpload = async () => {
        if (!file) return

        setUploading(true)
        setResult(null)

        try {
            const formData = new FormData()
            formData.append('file', file)

            const response = await fetch('/api/personnel/import', {
                method: 'POST',
                body: formData,
            })

            if (!response.ok) {
                const text = await response.text()
                throw new Error(text || 'Upload failed')
            }

            const data: ImportResult = await response.json()
            setResult(data)

            // Refresh the page to show new personnel
            if (data.imported > 0) {
                router.refresh()
            }
        } catch (error) {
            console.error('Upload error:', error)
            alert(error instanceof Error ? error.message : 'Yükleme başarısız oldu')
        } finally {
            setUploading(false)
        }
    }

    const handleDownloadTemplate = async () => {
        try {
            const response = await fetch('/api/personnel/template')
            const blob = await response.blob()
            const url = window.URL.createObjectURL(blob)
            const a = document.createElement('a')
            a.href = url
            a.download = 'personel-sablonu.xlsx'
            document.body.appendChild(a)
            a.click()
            window.URL.revokeObjectURL(url)
            document.body.removeChild(a)
        } catch (error) {
            console.error('Template download error:', error)
            alert('Şablon indirme başarısız oldu')
        }
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="outline" className="gap-2">
                    <Upload className="h-4 w-4" />
                    Excel'den İçeri Aktar
                </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
                <DialogHeader>
                    <DialogTitle>Personel Toplu İçeri Aktarma</DialogTitle>
                    <DialogDescription>
                        Excel dosyasından toplu personel yükleyin
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-4">
                    {/* Download Template Button */}
                    <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
                        <div className="flex items-center gap-3">
                            <FileSpreadsheet className="h-5 w-5 text-muted-foreground" />
                            <div>
                                <p className="text-sm font-medium">Excel Şablonu</p>
                                <p className="text-xs text-muted-foreground">
                                    Önce şablonu indirin ve doldurun
                                </p>
                            </div>
                        </div>
                        <Button
                            variant="secondary"
                            size="sm"
                            onClick={handleDownloadTemplate}
                            className="gap-2"
                        >
                            <Download className="h-4 w-4" />
                            Şablonu İndir
                        </Button>
                    </div>

                    {/* File Upload */}
                    <div className="space-y-2">
                        <label className="text-sm font-medium">Doldurulmuş Excel Dosyasını Yükleyin</label>
                        <div className="flex gap-2">
                            <input
                                type="file"
                                accept=".xlsx,.xls"
                                onChange={handleFileChange}
                                className="flex-1 text-sm file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-primary-foreground hover:file:bg-primary/90"
                            />
                            <Button
                                onClick={handleUpload}
                                disabled={!file || uploading}
                                className="gap-2"
                            >
                                {uploading ? (
                                    <>
                                        <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                                        Yükleniyor...
                                    </>
                                ) : (
                                    <>
                                        <Upload className="h-4 w-4" />
                                        Yükle
                                    </>
                                )}
                            </Button>
                        </div>
                        {file && (
                            <p className="text-xs text-muted-foreground">
                                Seçili dosya: {file.name}
                            </p>
                        )}
                    </div>

                    {/* Results */}
                    {result && (
                        <div className="space-y-3 border-t pt-4">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <CheckCircle2 className="h-5 w-5 text-green-500" />
                                    <span className="font-medium">
                                        Başarılı: {result.imported} kayıt
                                    </span>
                                </div>
                                {result.failed > 0 && (
                                    <div className="flex items-center gap-2">
                                        <XCircle className="h-5 w-5 text-red-500" />
                                        <span className="font-medium text-red-600">
                                            Hatalı: {result.failed} kayıt
                                        </span>
                                    </div>
                                )}
                            </div>

                            {/* Error Details */}
                            {result.errors.length > 0 && (
                                <div className="space-y-2">
                                    <div className="flex items-center gap-2">
                                        <AlertCircle className="h-4 w-4 text-orange-500" />
                                        <span className="text-sm font-medium">Hata Detayları:</span>
                                    </div>
                                    <div className="max-h-40 overflow-y-auto space-y-1 text-xs">
                                        {result.errors.map((error, idx) => (
                                            <div key={idx} className="p-2 bg-red-50 dark:bg-red-950 rounded text-red-900 dark:text-red-100">
                                                <span className="font-medium">Satır {error.row}:</span> {error.message}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    )
}
