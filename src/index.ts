import "dotenv/config"
import express, { type Request, type Response, type NextFunction } from "express"
import cors from "cors"
import identifyRouter from "./routes/identify.js"

const app = express()

// Middleware
app.use(cors())
app.use(express.json())

// Root endpoint
app.get("/", (req: Request, res: Response) => {
    res.json({
        message: "Bitespeed Identity Reconciliation API",
        version: "1.0.0",
        endpoints: {
            health: "GET /health",
            identify: "POST /identify"
        }
    })
})

// Routes
app.use("/identify", identifyRouter)

// Health check endpoint
app.get("/health", (req: Request, res: Response) => {
    res.json({ status: "ok" })
})

// 404 handler
app.use((req: Request, res: Response) => {
    res.status(404).json({
        error: "Route not found"
    })
})

// Global error handler
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
    console.error("Unhandled error:", err)
    res.status(500).json({
        error: "Internal server error"
    })
})

const PORT = process.env.PORT || 3000

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`)
})