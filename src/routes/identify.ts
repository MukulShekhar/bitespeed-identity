import express, { type Request, type Response } from "express"
import { identifyContact } from "../services/contactService.js"

const router = express.Router()

router.post("/", async (req: Request, res: Response) => {
    try {
        const { email, phoneNumber } = req.body

        // Validate input types
        if (email !== undefined && email !== null && typeof email !== "string") {
            return res.status(400).json({
                error: "email must be a string or null"
            })
        }

        if (phoneNumber !== undefined && phoneNumber !== null && typeof phoneNumber !== "string") {
            return res.status(400).json({
                error: "phoneNumber must be a string or null"
            })
        }

        // Validate that at least one identifier is provided
        if (!email && !phoneNumber) {
            return res.status(400).json({
                error: "Either email or phoneNumber must be provided"
            })
        }

        // Normalize empty strings to undefined
        const normalizedEmail = email === "" ? undefined : email
        const normalizedPhoneNumber = phoneNumber === "" ? undefined : phoneNumber

        const result = await identifyContact(normalizedEmail, normalizedPhoneNumber)

        res.json(result)
    } catch (error) {
        console.error("Error in identify endpoint:", error)
        
        if (error instanceof Error) {
            return res.status(500).json({
                error: error.message || "Internal server error"
            })
        }

        res.status(500).json({
            error: "Internal server error"
        })
    }
})

export default router