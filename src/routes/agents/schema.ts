import z from "zod"

export const agentInputSchema = z.object({
    input: z.string(),
})
