import { prisma } from "@/lib/prisma"
import { headers } from "next/headers"

export type AuditAction =
    | "CREATE_COMPANY"
    | "UPDATE_COMPANY"
    | "USER_LOGIN"
    | "CREATE_USER"
    | "UPDATE_USER"
    | "DELETE_USER"
    | "CREATE_TRAINING"
    | "UPDATE_TRAINING"
    | "DELETE_TRAINING"
    | "ASSIGN_TRAINING"
    | "CREATE_INVENTORY"
    | "ASSIGN_INVENTORY"
    | "SIGN_DOCUMENT"

export async function logAudit(
    action: AuditAction,
    entityType: string,
    entityId: string,
    details: any,
    userId?: string,
    companyId?: string
) {
    try {
        const headersList = await headers()
        const ipAddress = headersList.get("x-forwarded-for") || "unknown"
        const userAgent = headersList.get("user-agent") || "unknown"

        if (!companyId) {
            throw new Error("audit companyId required")
        }

        await prisma.auditLog.create({
            data: {
                action,
                entityType,
                entityId,
                details,
                userId,
                companyId,
                ipAddress,
                userAgent
            }
        })
    } catch (error) {
        console.error("Failed to log audit:", error)
    }
}
