import z from "zod"

export const postProjectSchema = z.object({
    name: z.string(),
    description: z.string(),
    start_date: z.coerce.date(),
    end_date: z.coerce.date(),
})

export const postProjectParamSchema = z.object(({
    organisation_id: z.coerce.number()
}))

export const getFileSchema = z.object({
    file_path: z.string(),
})
