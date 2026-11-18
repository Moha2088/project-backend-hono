import { Hono } from "hono"
import { AppEnv } from "../../env"
import { zValidator } from "@hono/zod-validator"
import type { ContentfulStatusCode } from "hono/utils/http-status"
import { loginSchema, registerSchema, resetPasswordSchema } from "./schema"
import { getToken } from "../../utils/auth/getToken"
import { sentryLogger } from "../../logger"
import {
    getAuthenticatedUser,
    loginUser,
    registerUser,
    resetPassword,
    signOut,
} from "../../services/authService"

export const authRouter = new Hono<AppEnv>()

authRouter.post("/register", zValidator("json", registerSchema), async (c) => {
    const { email, name, password } = c.req.valid("json")

    const supabase = c.get("supabase")

    const { data, error } = await registerUser(
        { email, name, password },
        supabase,
    )

    if (error) {
        return c.json(error)
    }

    return c.json(
        {
            access_token: data.session?.access_token,
        },
        201,
    )
})

authRouter.post("/login", zValidator("json", loginSchema), async (c) => {
    const { email, password } = c.req.valid("json")

    const supabase = c.get("supabase")

    const { data, error } = await loginUser({ email, password }, supabase)

    if (error) {
        return c.json(error, (error.code ?? 400) as ContentfulStatusCode)
    }

    sentryLogger.info("User has been logged in", {
        user_id: data.user.id,
    })

    return c.json({
        access_token: data.session.access_token,
    })
})

authRouter.get("/me", async (c) => {
    const supabase = c.get("supabase")

    const headerValue = c.req.header("Authorization")

    if (!headerValue?.startsWith("Bearer")) {
        return c.text("Unauthorized", 401)
    }

    const token = getToken(headerValue)

    const { data, error } = await getAuthenticatedUser(token, supabase)

    if (error) {
        return c.json(error)
    }

    const user = {
        id: data.user?.id,
        email: data.user?.email,
        role: data.user?.role,
    }

    return c.json(user)
})

authRouter.post("/sign-out", async (c) => {
    const supabase = c.get("supabase")

    const { error } = await signOut(supabase)

    if (error) {
        return c.json(error)
    }

    return c.body(null)
})

authRouter.post(
    "reset-password/:email",
    zValidator("param", resetPasswordSchema),
    async (c) => {
        const { email } = c.req.valid("param")

        const supabase = c.get("supabase")

        const { error } = await resetPassword(email, supabase)

        if (error) {
            return c.json(error, error.status as ContentfulStatusCode)
        }

        return c.body(null, 204)
    },
)
