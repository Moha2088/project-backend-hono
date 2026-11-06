import z from "zod"

export const getUserSchema = z.object({
    id: z.uuid(),
})

export const patchUserBodySchema = z.object({
    email: z.email().optional(),
    name: z.string().optional(),
    password: z
        .string()
        .min(8, "Password must be at least 8 characters")
        .regex(
            /^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/,
            "Password must be at least 8 characters and include an uppercase letter, a lowercase letter, a number, and a special character",
        )
        .optional(),
})

export const patchUserParamSchema = z.object({
    id: z.uuid(),
})

export const deleteUserSchema = z.object({
    id: z.uuid(),
})

export const getAvatarSchema = z.object({
    id: z.uuid(),
})

export const deleteAvatarParamSchema = z.object({
    id: z.uuid(),
})
