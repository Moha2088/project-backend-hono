import z from "zod"

export const registerSchema = z.object({
    email: z.email(),
    name: z.string(),
    password: z
        .string()
        .min(8, "Password must be at least 8 characters")
        .regex(
            /^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/,
            "Password must be at least 8 characters and include an uppercase letter, a lowercase letter, a number, and a special character",
        ),
})

export const loginSchema = registerSchema.omit({ name: true })

export const resetPasswordSchema = z.object({
    email: z.email(),
})
