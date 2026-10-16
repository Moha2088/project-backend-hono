import z from "zod"

export const postOrganisationSchema = z.object({
    name: z.string(),
})
