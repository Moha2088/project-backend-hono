import z from "zod"

export const postProjectSchema = z.object({
    name: z.string(),
    description: z.string(),
    start_date: z.date(),
    end_date: z.date(),
})

export const getFileSchema = z.object({
    file_path: z.string(),
})
