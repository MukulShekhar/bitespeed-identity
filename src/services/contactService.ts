import prisma from "../database/prismaClient.js"
import { LinkPrecedence } from "../../generated/prisma/enums.js"

type Contact = {
    id: number
    phoneNumber: string | null
    email: string | null
    linkedId: number | null
    linkPrecedence: LinkPrecedence
    createdAt: Date
    updatedAt: Date
    deletedAt: Date | null
}

export async function identifyContact(email?: string, phoneNumber?: string) {
    // Validate that at least one identifier is provided
    if (!email && !phoneNumber) {
        throw new Error("Either email or phoneNumber must be provided")
    }

    // Find all contacts that match the incoming email or phoneNumber
    const existingContacts = await prisma.contact.findMany({
        where: {
            OR: [
                ...(email ? [{ email: email }] : []),
                ...(phoneNumber ? [{ phoneNumber: phoneNumber }] : [])
            ]
        }
    })

    // Case 1: No contacts found - create new primary contact
    if (existingContacts.length === 0) {
        const newContact = await prisma.contact.create({
            data: {
                email: email || null,
                phoneNumber: phoneNumber || null,
                linkPrecedence: LinkPrecedence.primary
            }
        })

        return {
            contact: {
                primaryContactId: newContact.id,
                emails: email ? [email] : [],
                phoneNumbers: phoneNumber ? [phoneNumber] : [],
                secondaryContactIds: []
            }
        }
    }

    // Find all primary contacts from the existing matches
    const primaryContacts = existingContacts.filter((c: Contact) => c.linkPrecedence === LinkPrecedence.primary)
    
    // Get all primary contact IDs (including those linked via linkedId)
    const primaryIds = new Set<number>()
    for (const contact of existingContacts) {
        if (contact.linkPrecedence === LinkPrecedence.primary) {
            primaryIds.add(contact.id)
        } else if (contact.linkedId) {
            primaryIds.add(contact.linkedId)
        }
    }

    // If multiple primary contacts found, we need to merge them
    // Keep the oldest one as primary, convert others to secondary
    if (primaryIds.size > 1) {
        const primaryContactsList = await prisma.contact.findMany({
            where: {
                id: { in: Array.from(primaryIds) },
                linkPrecedence: LinkPrecedence.primary
            },
            orderBy: {
                createdAt: "asc"
            }
        })

        if (primaryContactsList.length === 0) {
            throw new Error("No primary contacts found during merge")
        }

        const oldestPrimary = primaryContactsList[0]
        if (!oldestPrimary) {
            throw new Error("Failed to get oldest primary contact")
        }
        
        const otherPrimaries = primaryContactsList.slice(1)

        // Convert other primary contacts to secondary
        if (otherPrimaries.length > 0) {
            await prisma.contact.updateMany({
                where: {
                    id: { in: otherPrimaries.map((p: Contact) => p.id) }
                },
                data: {
                    linkPrecedence: LinkPrecedence.secondary,
                    linkedId: oldestPrimary.id
                }
            })

            // Update any contacts that were linked to the old primaries
            for (const oldPrimary of otherPrimaries) {
                await prisma.contact.updateMany({
                    where: {
                        linkedId: oldPrimary.id
                    },
                    data: {
                        linkedId: oldestPrimary.id
                    }
                })
            }
        }
    }

    // Get the final primary contact ID
    let finalPrimaryId: number
    if (primaryIds.size > 0) {
        const primaryIdsArray = Array.from(primaryIds)
        const primaryContact = await prisma.contact.findFirst({
            where: {
                id: { in: primaryIdsArray },
                linkPrecedence: LinkPrecedence.primary
            },
            orderBy: {
                createdAt: "asc"
            }
        })
        const firstPrimaryId = primaryIdsArray[0]
        if (firstPrimaryId === undefined) {
            throw new Error("No primary IDs found")
        }
        finalPrimaryId = primaryContact?.id ?? firstPrimaryId
    } else {
        const firstContact = existingContacts[0]
        if (!firstContact) {
            throw new Error("No existing contacts found")
        }
        finalPrimaryId = firstContact.linkedId ?? firstContact.id
    }

    // Get all contacts linked to this primary
    const allLinkedContacts = await prisma.contact.findMany({
        where: {
            OR: [
                { id: finalPrimaryId },
                { linkedId: finalPrimaryId }
            ]
        }
    })

    // Check if we need to create a new secondary contact
    const existingEmails = new Set(allLinkedContacts.map((c: Contact) => c.email).filter(Boolean))
    const existingPhones = new Set(allLinkedContacts.map((c: Contact) => c.phoneNumber).filter(Boolean))

    const needsNewContact = 
        (email && !existingEmails.has(email)) || 
        (phoneNumber && !existingPhones.has(phoneNumber))

    if (needsNewContact) {
        await prisma.contact.create({
            data: {
                email: email || null,
                phoneNumber: phoneNumber || null,
                linkPrecedence: LinkPrecedence.secondary,
                linkedId: finalPrimaryId ?? null
            }
        })

        // Refresh the linked contacts list
        const updatedLinkedContacts = await prisma.contact.findMany({
            where: {
                OR: [
                    { id: finalPrimaryId },
                    { linkedId: finalPrimaryId }
                ]
            }
        })

        const emails = [...new Set(updatedLinkedContacts.map((c: Contact) => c.email).filter(Boolean) as string[])]
        const phones = [...new Set(updatedLinkedContacts.map((c: Contact) => c.phoneNumber).filter(Boolean) as string[])]

        const secondaryIds = updatedLinkedContacts
            .filter((c: Contact) => c.linkPrecedence === LinkPrecedence.secondary)
            .map((c: Contact) => c.id)

        return {
            contact: {
                primaryContactId: finalPrimaryId,
                emails,
                phoneNumbers: phones,
                secondaryContactIds: secondaryIds
            }
        }
    }

    // No new contact needed, return existing data
    const emails = [...new Set(allLinkedContacts.map((c: Contact) => c.email).filter(Boolean) as string[])]
    const phones = [...new Set(allLinkedContacts.map((c: Contact) => c.phoneNumber).filter(Boolean) as string[])]

    const secondaryIds = allLinkedContacts
        .filter((c: Contact) => c.linkPrecedence === LinkPrecedence.secondary)
        .map((c: Contact) => c.id)

    return {
        contact: {
            primaryContactId: finalPrimaryId,
            emails,
            phoneNumbers: phones,
            secondaryContactIds: secondaryIds
        }
    }
}