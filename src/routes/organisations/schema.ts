import z from "zod"

export const postOrganisationSchema = z.object({
    name: z.string(),
})

export const getOrganisationSchema = z.object({
    id: z.number()
})