import * as XLSX from 'xlsx'
import { PrismaClient, BloodType, EducationLevel } from '@prisma/client'

export interface ImportRow {
    firstName: string
    lastName: string
    tcNo?: string
    jobTitle?: string
    entryDate?: string
    bloodType?: string
    educationLevel?: string
}

export interface ImportResult {
    imported: number
    failed: number
    errors: ImportError[]
}

export interface ImportError {
    row: number
    message: string
    data?: any
}

export class ImportService {
    private prisma: PrismaClient

    constructor(prisma: PrismaClient) {
        this.prisma = prisma
    }

    /**
     * Parse Excel file buffer to JSON rows
     */
    parseExcel(buffer: Buffer): ImportRow[] {
        const workbook = XLSX.read(buffer, { type: 'buffer' })
        const sheetName = workbook.SheetNames[0]
        const worksheet = workbook.Sheets[sheetName]

        const data = XLSX.utils.sheet_to_json(worksheet, { raw: false })

        return data.map((row: any) => ({
            firstName: row['Ad'] || row['firstName'] || '',
            lastName: row['Soyad'] || row['lastName'] || '',
            tcNo: row['TC No'] || row['tcNo'] || '',
            jobTitle: row['Görev'] || row['jobTitle'] || '',
            entryDate: row['İşe Giriş Tarihi'] || row['entryDate'] || '',
            bloodType: row['Kan Grubu'] || row['bloodType'] || '',
            educationLevel: row['Eğitim Seviyesi'] || row['educationLevel'] || '',
        }))
    }

    /**
     * Validate a single row
     */
    validateRow(row: ImportRow, rowIndex: number): string | null {
        // Required fields
        if (!row.firstName || row.firstName.trim() === '') {
            return `Ad (First Name) is required`
        }
        if (!row.lastName || row.lastName.trim() === '') {
            return `Soyad (Last Name) is required`
        }

        // TC No validation: must be 11 digits if provided
        if (row.tcNo && row.tcNo.trim() !== '') {
            const tcNoClean = row.tcNo.replace(/\s/g, '')
            if (!/^\d{11}$/.test(tcNoClean)) {
                return `TC No must be exactly 11 digits`
            }
        }

        // Blood Type validation
        if (row.bloodType && row.bloodType.trim() !== '') {
            const validBloodTypes = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', '0+', '0-',
                'A_POS', 'A_NEG', 'B_POS', 'B_NEG', 'AB_POS', 'AB_NEG', 'O_POS', 'O_NEG']
            if (!validBloodTypes.includes(row.bloodType)) {
                return `Invalid blood type: ${row.bloodType}`
            }
        }

        return null
    }

    /**
     * Map blood type string to enum
     */
    mapBloodType(bloodType?: string): BloodType | null {
        if (!bloodType) return null

        const mapping: Record<string, BloodType> = {
            'A+': 'A_POS',
            'A-': 'A_NEG',
            'B+': 'B_POS',
            'B-': 'B_NEG',
            'AB+': 'AB_POS',
            'AB-': 'AB_NEG',
            '0+': 'O_POS',
            '0-': 'O_NEG',
            'A_POS': 'A_POS',
            'A_NEG': 'A_NEG',
            'B_POS': 'B_POS',
            'B_NEG': 'B_NEG',
            'AB_POS': 'AB_POS',
            'AB_NEG': 'AB_NEG',
            'O_POS': 'O_POS',
            'O_NEG': 'O_NEG',
        }

        return mapping[bloodType] || null
    }

    /**
     * Map education level string to enum
     */
    mapEducationLevel(level?: string): EducationLevel | null {
        if (!level) return null

        const mapping: Record<string, EducationLevel> = {
            'İlkokul': 'PRIMARY',
            'Lise': 'HIGH_SCHOOL',
            'Üniversite': 'UNIVERSITY',
            'Yüksek Lisans': 'MASTER',
            'Doktora': 'PHD',
            'PRIMARY': 'PRIMARY',
            'HIGH_SCHOOL': 'HIGH_SCHOOL',
            'UNIVERSITY': 'UNIVERSITY',
            'MASTER': 'MASTER',
            'PHD': 'PHD',
        }

        return mapping[level] || null
    }

    /**
     * Import personnel for a specific company
     */
    async importPersonnel(
        companyId: string,
        rows: ImportRow[]
    ): Promise<ImportResult> {
        const errors: ImportError[] = []
        const validRows: Array<{ row: ImportRow, index: number }> = []

        // Step 1: Validate all rows
        for (let i = 0; i < rows.length; i++) {
            const row = rows[i]
            const rowNumber = i + 2 // Excel rows start at 2 (1 is header)

            const error = this.validateRow(row, rowNumber)
            if (error) {
                errors.push({ row: rowNumber, message: error, data: row })
                continue
            }

            validRows.push({ row, index: rowNumber })
        }

        // Step 2: Check for duplicate TC Nos within the company
        if (validRows.length > 0) {
            const tcNos = validRows
                .map(v => v.row.tcNo?.replace(/\s/g, ''))
                .filter(tc => tc && tc !== '')

            if (tcNos.length > 0) {
                const existing = await this.prisma.personnel.findMany({
                    where: {
                        companyId,
                        tcNo: { in: tcNos as string[] }
                    },
                    select: { tcNo: true }
                })

                const existingTcNos = new Set(existing.map(p => p.tcNo))

                validRows.forEach(({ row, index }) => {
                    const tcNo = row.tcNo?.replace(/\s/g, '')
                    if (tcNo && existingTcNos.has(tcNo)) {
                        errors.push({
                            row: index,
                            message: `TC No ${tcNo} already exists in this company`,
                            data: row
                        })
                    }
                })
            }
        }

        // Remove rows with duplicate errors
        const finalValidRows = validRows.filter(({ row, index }) => {
            return !errors.some(e => e.row === index)
        })

        // Step 3: Bulk insert valid rows in a transaction
        let imported = 0
        if (finalValidRows.length > 0) {
            try {
                await this.prisma.$transaction(
                    finalValidRows.map(({ row }) => {
                        const tcNo = row.tcNo?.replace(/\s/g, '') || null
                        const entryDate = row.entryDate ? new Date(row.entryDate) : null

                        return this.prisma.personnel.create({
                            data: {
                                companyId,
                                firstName: row.firstName.trim(),
                                lastName: row.lastName.trim(),
                                tcNo: tcNo,
                                jobTitle: row.jobTitle?.trim() || null,
                                entryDate: entryDate,
                                bloodType: this.mapBloodType(row.bloodType),
                                educationLevel: this.mapEducationLevel(row.educationLevel),
                                status: 'ACTIVE',
                            }
                        })
                    })
                )
                imported = finalValidRows.length
            } catch (error) {
                console.error('Transaction error:', error)
                throw new Error('Failed to import personnel data')
            }
        }

        return {
            imported,
            failed: errors.length,
            errors
        }
    }
}
