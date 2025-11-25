import { NextResponse } from "next/server"
import * as XLSX from 'xlsx'

export const dynamic = 'force-dynamic'

export async function GET() {
    try {
        // Create a new workbook
        const wb = XLSX.utils.book_new()

        // Define template data with headers
        const templateData = [
            {
                'Ad': '',
                'Soyad': '',
                'TC No': '',
                'Görev': '',
                'İşe Giriş Tarihi': '',
                'Kan Grubu': '',
                'Eğitim Seviyesi': ''
            },
            {
                'Ad': 'Ahmet',
                'Soyad': 'Yılmaz',
                'TC No': '12345678901',
                'Görev': 'Mühendis',
                'İşe Giriş Tarihi': '2024-01-15',
                'Kan Grubu': 'A+',
                'Eğitim Seviyesi': 'Üniversite'
            },
            {
                'Ad': 'Ayşe',
                'Soyad': 'Kaya',
                'TC No': '98765432109',
                'Görev': 'Teknisyen',
                'İşe Giriş Tarihi': '2024-02-01',
                'Kan Grubu': 'B+',
                'Eğitim Seviyesi': 'Lise'
            }
        ]

        // Create worksheet
        const ws = XLSX.utils.json_to_sheet(templateData)

        // Set column widths
        ws['!cols'] = [
            { wch: 15 }, // Ad
            { wch: 15 }, // Soyad
            { wch: 15 }, // TC No
            { wch: 20 }, // Görev
            { wch: 20 }, // İşe Giriş Tarihi
            { wch: 15 }, // Kan Grubu
            { wch: 20 }  // Eğitim Seviyesi
        ]

        // Add worksheet to workbook
        XLSX.utils.book_append_sheet(wb, ws, 'Personel Şablonu')

        // Generate buffer
        const buffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' })

        // Return as download
        return new NextResponse(buffer, {
            headers: {
                'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
                'Content-Disposition': 'attachment; filename="personel-sablonu.xlsx"'
            }
        })

    } catch (error) {
        console.error('Template generation error:', error)
        return new NextResponse("Failed to generate template", { status: 500 })
    }
}
