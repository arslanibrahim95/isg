import 'dotenv/config'
import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient({
    datasources: {
        db: {
            url: process.env.DATABASE_URL
        }
    }
} as any)

async function main() {
    const passwordHash = await bcrypt.hash('password123', 10)

    // Create two demo companies
    const companyA = await prisma.company.upsert({
        where: { taxNumber: '1234567890' },
        update: { name: 'Demo Company A', address: 'Istanbul, Turkey' },
        create: {
            name: 'Demo Company A',
            taxNumber: '1234567890',
            address: 'Istanbul, Turkey',
        }
    })
    const companyB = await prisma.company.upsert({
        where: { taxNumber: '9876543210' },
        update: { name: 'Demo Company B', address: 'Ankara, Turkey' },
        create: {
            name: 'Demo Company B',
            taxNumber: '9876543210',
            address: 'Ankara, Turkey',
        }
    })

    // Create a User
    const user = await prisma.user.upsert({
        where: { email: 'admin@example.com' },
        update: {},
        create: {
            email: 'admin@example.com',
            passwordHash,
            role: 'SUPER_ADMIN',
            companyId: companyA.id
        },
    })

    // Create a Company Admin for Company B
    await prisma.user.upsert({
        where: { email: 'admin-b@example.com' },
        update: {},
        create: {
            email: 'admin-b@example.com',
            passwordHash,
            role: 'COMPANY_ADMIN',
            companyId: companyB.id
        },
    })

    // Create some dummy personnel for testing
    await prisma.personnel.createMany({
        data: [
            {
                companyId: companyA.id,
                firstName: 'Ali',
                lastName: 'Yilmaz',
                jobTitle: 'Engineer',
                tcNo: '11111111111'
            },
            {
                companyId: companyA.id,
                firstName: 'Ayse',
                lastName: 'Demir',
                jobTitle: 'Manager',
                tcNo: '22222222222'
            }
        ],
        skipDuplicates: true,
    })

    await prisma.personnel.createMany({
        data: [
            {
                companyId: companyB.id,
                firstName: 'Mehmet',
                lastName: 'Kaya',
                jobTitle: 'Technician',
                tcNo: '33333333333'
            },
            {
                companyId: companyB.id,
                firstName: 'Fatma',
                lastName: 'Çelik',
                jobTitle: 'Operator',
                tcNo: '44444444444'
            }
        ],
        skipDuplicates: true,
    })

    console.log({ user })
}

main()
    .then(async () => {
        await prisma.$disconnect()
    })
    .catch(async (e) => {
        console.error(e)
        await prisma.$disconnect()
        process.exit(1)
    })
