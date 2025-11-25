import 'dotenv/config'
import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { PrismaClient } from '@prisma/client'
import { withTenant } from '../src/lib/prisma-tenant'

const prisma = new PrismaClient()

describe('RBAC x Tenant Matrix', () => {
  let companyA: any
  let companyB: any
  let users: any
  let trainingA: any

  beforeAll(async () => {
    companyA = await prisma.company.create({ data: { name: 'Matrix A', taxNumber: 'MA' + Date.now() } })
    companyB = await prisma.company.create({ data: { name: 'Matrix B', taxNumber: 'MB' + Date.now() } })

    users = {
      A_SUPER: await prisma.user.create({ data: { email: 'a_super@example.com', passwordHash: 'x', role: 'SUPER_ADMIN' } }),
      A_ADMIN: await prisma.user.create({ data: { email: 'a_admin@example.com', passwordHash: 'x', role: 'COMPANY_ADMIN', companyId: companyA.id } }),
      A_EXPERT: await prisma.user.create({ data: { email: 'a_expert@example.com', passwordHash: 'x', role: 'SAFETY_EXPERT', companyId: companyA.id } }),
      A_SITE: await prisma.user.create({ data: { email: 'a_site@example.com', passwordHash: 'x', role: 'SITE_USER', companyId: companyA.id } }),
      B_ADMIN: await prisma.user.create({ data: { email: 'b_admin@example.com', passwordHash: 'x', role: 'COMPANY_ADMIN', companyId: companyB.id } }),
      B_EXPERT: await prisma.user.create({ data: { email: 'b_expert@example.com', passwordHash: 'x', role: 'SAFETY_EXPERT', companyId: companyB.id } }),
      B_SITE: await prisma.user.create({ data: { email: 'b_site@example.com', passwordHash: 'x', role: 'SITE_USER', companyId: companyB.id } }),
    }

    trainingA = await prisma.training.create({ data: { companyId: companyA.id, title: 'Matrix Training A', date: new Date() } })
  })

  afterAll(async () => {
    await prisma.training.delete({ where: { id: trainingA.id } })
    await prisma.user.deleteMany({ where: { email: { endsWith: '@example.com' } } })
    await prisma.company.delete({ where: { id: companyA.id } })
    await prisma.company.delete({ where: { id: companyB.id } })
    await prisma.$disconnect()
  })

  it('Company A users read Company A training', async () => {
    const tenantA = withTenant(prisma, companyA.id)
    const res1 = await tenantA.training.findUnique({ where: { id: trainingA.id } })
    expect(res1?.id).toBe(trainingA.id)
  })

  it('Company B users cannot read Company A training', async () => {
    const tenantB = withTenant(prisma, companyB.id)
    const resB = await tenantB.training.findUnique({ where: { id: trainingA.id } })
    expect(resB).toBeNull()
  })
})

