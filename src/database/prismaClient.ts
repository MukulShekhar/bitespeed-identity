import { PrismaClient } from "../../generated/prisma/client.js"
import { PrismaPg } from "@prisma/adapter-pg"
import { Pool } from "pg"

const connectionString = process.env.DATABASE_URL
if (!connectionString) {
    throw new Error("DATABASE_URL environment variable is not set")
}

// Parse connection string and ensure SSL for cloud databases
let poolConfig: { connectionString: string; ssl?: any } = { connectionString }

// Check if it's a cloud database (Render, Railway, etc.) and add SSL
const isCloudDatabase = connectionString.includes("render.com") || 
                       connectionString.includes("railway.app") ||
                       connectionString.includes("supabase.co") ||
                       connectionString.includes("amazonaws.com") ||
                       connectionString.includes("azure.com")

if (isCloudDatabase && !connectionString.includes("sslmode")) {
    // Add SSL mode if not present
    const separator = connectionString.includes("?") ? "&" : "?"
    poolConfig.connectionString = `${connectionString}${separator}sslmode=require`
    poolConfig.ssl = { rejectUnauthorized: false }
}

const pool = new Pool(poolConfig)
const adapter = new PrismaPg(pool)
const prisma = new PrismaClient({ adapter })

export default prisma