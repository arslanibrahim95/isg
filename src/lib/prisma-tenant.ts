import { PrismaClient } from "@prisma/client"

export function withTenant(client: PrismaClient, companyId: string) {
    return client.$extends({
        query: {
            $allModels: {
                async findMany({ args, query }) {
                    args.where = { ...args.where, companyId }
                    return query(args)
                },
                async findFirst({ args, query }) {
                    args.where = { ...args.where, companyId }
                    return query(args)
                },
                async findUnique({ args, query }) {
                    // findUnique requires a unique constraint. 
                    // If we filter by companyId, it effectively becomes findFirst.
                    // However, Prisma doesn't allow adding extra fields to findUnique where clause easily 
                    // if they are not part of the unique identifier.
                    // So we might need to change this to findFirst or ensure unique constraints include companyId.

                    // For now, we will assume standard findUnique is used for ID lookups which are globally unique (UUIDs).
                    // But to be safe and enforce tenancy, we should verify the result belongs to the company.

                    const result = await query(args)
                    if (result && (result as any).companyId && (result as any).companyId !== companyId) {
                        return null // Pretend it doesn't exist
                    }
                    return result
                },
                async create({ args, query }) {
                    (args.data as any).companyId = companyId
                    return query(args)
                },
                async createMany({ args, query }) {
                    if (Array.isArray(args.data)) {
                        args.data.forEach((item: any) => item.companyId = companyId)
                    } else {
                        (args.data as any).companyId = companyId
                    }
                    return query(args)
                },
                async update({ args, query }) {
                    args.where = { ...args.where, companyId }
                    return query(args)
                },
                async updateMany({ args, query }) {
                    args.where = { ...args.where, companyId }
                    return query(args)
                },
                async delete({ args, query }) {
                    args.where = { ...args.where, companyId }
                    return query(args)
                },
                async deleteMany({ args, query }) {
                    args.where = { ...args.where, companyId }
                    return query(args)
                },
            },
        },
    })
}
