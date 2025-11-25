// Load environment variables FIRST, before any other imports
import { config } from 'dotenv'
config({ path: '.env.local' })
config({ path: '.env' })

// Now import Prisma and other dependencies
import { PrismaClient } from '@prisma/client'
import { withTenant } from '../src/lib/prisma-tenant'
import { v4 as uuidv4 } from 'uuid'

async function main() {
    // Initialize Prisma INSIDE the async function
    const prisma = new PrismaClient()

    console.log('🧪 Starting Tenant Isolation Test...\n')

    let companyA: any
    let companyB: any
    let trainingA: any

    try {
        // 1. Setup: Create Company A and Company B
        console.log('📝 Step 1: Creating Company A and Company B...')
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
        console.log(`✅ Created Company A (${companyA.id}) and Company B (${companyB.id})\n`)

        // 2. Setup: Create a resource for Company A
        console.log('📝 Step 2: Creating a Training resource for Company A...')
        trainingA = await prisma.training.create({
            data: {
                companyId: companyA.id,
                title: "Secret Training A",
                date: new Date(),
            }
        })
        console.log(`✅ Created Training "${trainingA.title}" for Company A (${trainingA.id})\n`)

        // 3. Test: Attempt to access Company A's data as Company B
        console.log('🔒 Step 3: Testing Isolation - Company B trying to access Company A data...')
        const tenantClientB = withTenant(prisma, companyB.id)

        const result = await tenantClientB.training.findUnique({
            where: { id: trainingA.id }
        })

        // 4. Assert: Must return null (isolation working)
        if (result) {
            console.error('❌ FAILURE: Tenant B was able to access Tenant A\'s data!')
            console.error('Leaked Data:', result)
            await prisma.$disconnect()
            process.exit(1)
        } else {
            console.log('✅ SUCCESS: Tenant B could NOT access Tenant A\'s data (Result is null)\n')
        }

        // 5. Verify: Company A can access their own data
        console.log('🔓 Step 4: Verifying Company A can access their own data...')
        const tenantClientA = withTenant(prisma, companyA.id)
        const resultA = await tenantClientA.training.findUnique({
            where: { id: trainingA.id }
        })

        if (resultA && resultA.id === trainingA.id) {
            console.log('✅ SUCCESS: Tenant A can access their own data\n')
        } else {
            console.error('❌ FAILURE: Tenant A could NOT access their own data!')
            await prisma.$disconnect()
            process.exit(1)
        }

        console.log('🎉🎉🎉 ✅ ISOLATION TEST PASSED! 🎉🎉🎉')
        console.log('Multi-tenant isolation is working correctly!\n')

    } catch (error) {
        console.error('❌ Test failed with error:', error)
        await prisma.$disconnect()
        process.exit(1)
    } finally {
        // Cleanup
        console.log('🧹 Cleaning up test data...')
        if (trainingA) await prisma.training.delete({ where: { id: trainingA.id } }).catch(() => { })
        if (companyA) await prisma.company.delete({ where: { id: companyA.id } }).catch(() => { })
        if (companyB) await prisma.company.delete({ where: { id: companyB.id } }).catch(() => { })
        console.log('✅ Cleanup complete')
        await prisma.$disconnect()
    }
}

main()
    .catch((e) => {
        console.error('💥 Fatal error:', e)
        process.exit(1)
    })
