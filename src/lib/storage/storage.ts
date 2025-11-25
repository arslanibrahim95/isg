import { env } from "@/env"
import fs from "fs/promises"
import path from "path"
import { v4 as uuidv4 } from "uuid"

// Define the StorageProvider interface
export interface StorageProvider {
    upload(file: File | Blob, folder: string): Promise<string>
    delete(key: string): Promise<void>
    getSignedUrl(key: string): string
}

// Local Storage Provider (for development)
class LocalStorageProvider implements StorageProvider {
    private uploadDir = path.join(process.cwd(), "public", "uploads")

    constructor() {
        // Ensure upload directory exists
        fs.mkdir(this.uploadDir, { recursive: true }).catch(console.error)
    }

    async upload(file: File | Blob, folder: string): Promise<string> {
        const buffer = Buffer.from(await file.arrayBuffer())
        const fileName = `${uuidv4()}-${(file as File).name || "file"}`
        const folderPath = path.join(this.uploadDir, folder)

        await fs.mkdir(folderPath, { recursive: true })
        const filePath = path.join(folderPath, fileName)

        await fs.writeFile(filePath, buffer)

        return `/uploads/${folder}/${fileName}`
    }

    async delete(key: string): Promise<void> {
        // key is like /uploads/folder/filename
        const filePath = path.join(process.cwd(), "public", key)
        try {
            await fs.unlink(filePath)
        } catch (error) {
            console.error(`Failed to delete file: ${filePath}`, error)
        }
    }

    getSignedUrl(key: string): string {
        return key
    }
}

import { S3Client, PutObjectCommand, DeleteObjectCommand } from "@aws-sdk/client-s3"

// S3 Storage Provider
class S3StorageProvider implements StorageProvider {
    private client: S3Client
    private bucket: string
    private endpoint?: string

    constructor() {
        this.bucket = env.S3_BUCKET || "default-bucket"
        this.endpoint = env.S3_ENDPOINT

        this.client = new S3Client({
            region: "auto",
            endpoint: this.endpoint,
            credentials: {
                accessKeyId: env.S3_ACCESS_KEY || "",
                secretAccessKey: env.S3_SECRET_KEY || "",
            },
            forcePathStyle: true, // Needed for MinIO
        })
    }

    async upload(file: File | Blob, folder: string): Promise<string> {
        // Enforce naming convention: /{company_id}/{module_name}/{year}/{filename}
        // Folder argument should be passed as "companyId/moduleName"
        const year = new Date().getFullYear()
        const buffer = Buffer.from(await file.arrayBuffer())
        const fileName = `${uuidv4()}-${(file as File).name || "file"}`
        const key = `${folder}/${year}/${fileName}`

        await this.client.send(new PutObjectCommand({
            Bucket: this.bucket,
            Key: key,
            Body: buffer,
            ContentType: file.type,
            ACL: "public-read", // Assuming public access for now
        }))

        return key
    }

    async delete(key: string): Promise<void> {
        await this.client.send(new DeleteObjectCommand({
            Bucket: this.bucket,
            Key: key,
        }))
    }

    getSignedUrl(key: string): string {
        if (this.endpoint) {
            return `${this.endpoint}/${this.bucket}/${key}`
        }
        return `https://${this.bucket}.s3.amazonaws.com/${key}`
    }
}

// Factory to get the correct provider
function getStorageProvider(): StorageProvider {
    if (env.STORAGE_PROVIDER === "s3") {
        return new S3StorageProvider()
    }
    return new LocalStorageProvider()
}

export const storage = getStorageProvider()
