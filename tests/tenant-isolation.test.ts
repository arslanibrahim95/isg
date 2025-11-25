import 'dotenv/config'
import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { PrismaClient } from '@prisma/client'
import { withTenant } from '../src/lib/prisma-tenant'
import { v4 as uuidv4 } from 'uuid'

// Initialize Prisma Client
const prisma = new PrismaClient()

describe('Tenant Isolation (The Canary Test)', () => {
    let companyA: any
    let companyB: any
    let trainingA: any

    beforeAll(async () => {
        // 1. Seed: Create Company A and Company B
        companyA = await prisma.company.create({
            data: {
                name: "Company A " + uuidv4(),
                taxNumber: uuidv4().substring(0, 10) // Unique tax number
            }
        })
        companyB = await prisma.company.create({
            data: {
                name: "Company B " + uuidv4(),
                taxNumber: uuidv4().substring(0, 10)
            }
        })

        // 2. Seed: Create a resource for Company A
        trainingA = await prisma.training.create({
            data: {
                companyId: companyA.id,
                title: "Secret Training A",
                date: new Date(),
            }
        })
    })

    afterAll(async () => {
        // Cleanup
        if (trainingA) await prisma.training.delete({ where: { id: trainingA.id } })
        if (companyA) await prisma.company.delete({ where: { id: companyA.id } })
        if (companyB) await prisma.company.delete({ where: { id: companyB.id } })
        await prisma.$disconnect()
    })

    it('should NOT allow User B to access Company A data', async () => {
        // 3. Action: User B attempts to read Company A's data
        // We simulate User B by using the tenant middleware with Company B's ID
        const tenantClientB = withTenant(prisma, companyB.id)

        // Attempt to find the training created for Company A
        const result = await tenantClientB.training.findUnique({
            where: { id: trainingA.id }
        })

        // 4. ASSERT: The request MUST fail (return null or throw error)
        // In our middleware implementation, it returns null if not found/filtered
        expect(result).toBeNull()
    })

    it('should allow User A to access Company A data', async () => {
        // Verify that legitimate access works
        const tenantClientA = withTenant(prisma, companyA.id)

        const result = await tenantClientA.training.findUnique({
            where: { id: trainingA.id }
        })

        expect(result).not.toBeNull()
        expect(result?.id).toBe(trainingA.id)
    })
})
