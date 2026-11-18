import { Hono } from "hono"
import { AppEnv } from "../../env"
import { zValidator } from "@hono/zod-validator"
import {
    deleteAvatarParamSchema,
    deleteUserSchema,
    getAvatarSchema,
    getUserSchema,
    patchUserBodySchema,
    patchUserParamSchema,
} from "./schema"
import { getToken } from "../../utils/auth/getToken"
import { ContentfulStatusCode } from "hono/utils/http-status"
import { getSupabaseAdmin } from "../../middleware/supabase.middleware"
import {
    deleteAvatar,
    deleteUser,
    getAvatarUrl,
    getUserProfile,
    updateUser,
    uploadAvatar,
} from "../../services/userService"

export const userRouter = new Hono<AppEnv>()

userRouter.get("/:id", zValidator("param", getUserSchema), async (c) => {
    const { id } = c.req.valid("param")

    const headerValue = c.req.header("Authorization")

    if (!headerValue?.startsWith("Bearer")) {
        return c.body(null, 401)
    }

    const token = getToken(headerValue)

    const supabase = c.get("supabase")

    const { data, error } = await getUserProfile(token, supabase)

    if (error || !data) {
        return c.body(null, 401)
    }

    if (data.id !== id) {
        return c.body(null, 403)
    }

    return c.json(data)
})

userRouter.patch(
    "/:id",
    zValidator("json", patchUserBodySchema),
    zValidator("param", patchUserParamSchema),
    async (c) => {
        const { email, name, password } = c.req.valid("json")
        const { id } = c.req.valid("param")

        const headerValue = c.req.header("Authorization")

        if (!headerValue?.startsWith("Bearer")) {
            return c.body(null, 401)
        }

        const token = getToken(headerValue)

        const supabase = c.get("supabase")

        const { data: userData, error: userError } =
            await supabase.auth.getUser(token)

        if (userError) {
            return c.body(null, userError.status as ContentfulStatusCode)
        }

        if (userData.user.id !== id) {
            return c.body(null, 403)
        }

        const { error } = await updateUser({ email, name, password }, supabase)

        if (error) {
            return c.json(error, error.status as ContentfulStatusCode)
        }

        return c.body(null, 204)
    },
)

userRouter.delete("/:id", zValidator("param", deleteUserSchema), async (c) => {
    const { id } = c.req.valid("param")

    const headerValue = c.req.header("Authorization")

    if (!headerValue?.startsWith("Bearer")) {
        return c.body(null, 401)
    }

    const token = getToken(headerValue)

    const supabase = c.get("supabase")

    const { error } = await supabase.auth.getUser(token)

    if (error) {
        return c.json(error, error.status as ContentfulStatusCode)
    }

    const adminClient = getSupabaseAdmin(c)

    const { data, error: deleteError } = await deleteUser(id, adminClient)

    if (deleteError) {
        return c.json(deleteError, deleteError.status as ContentfulStatusCode)
    }

    return c.body(null, 204)
})

userRouter.post("/upload", async (c) => {
    const headerValue = c.req.header("Authorization")

    if (!headerValue?.startsWith("Bearer")) {
        return c.body(null, 401)
    }

    const supabase = c.get("supabase")

    const token = getToken(headerValue)

    const { data: userData, error: userError } =
        await supabase.auth.getUser(token)

    if (userError) {
        return c.body(null, 401)
    }

    const body = await c.req.parseBody()
    const file = body["file"]

    if (!(file instanceof File)) {
        return c.text("File is required", 400)
    }

    const { error } = await uploadAvatar(
        {
            user_id: userData.user.id,
            file,
            bucket: c.env.USERS_BUCKET,
        },
        supabase,
    )

    if (error) {
        return c.json(error)
    }

    return c.body(null, 201)
})

userRouter.get(
    "/avatar/:id",
    zValidator("param", getAvatarSchema),
    async (c) => {
        const { id } = c.req.valid("param")

        const headerValue = c.req.header("Authorization")

        if (!headerValue?.startsWith("Bearer")) {
            return c.body(null, 401)
        }

        const supabase = c.get("supabase")

        const token = getToken(headerValue)

        const { error: userError } = await supabase.auth.getUser(token)

        if (userError) {
            return c.body(null, 401)
        }

        const { data, error } = await getAvatarUrl(
            {
                user_id: id,
                bucket: c.env.USERS_BUCKET,
                expiresIn: Number(c.env.SIGNED_URL_EXPIRATION),
            },
            supabase,
        )

        if (error) {
            const status =
                "status" in error && typeof error.status === "number"
                    ? error.status
                    : 500
            return c.json(error, status as ContentfulStatusCode)
        }

        if (!data?.signedUrl) {
            return c.body(null, 404)
        }

        return c.json({
            signedUrl: data.signedUrl,
        })
    },
)

userRouter.delete(
    "/avatar/:id",
    zValidator("param", deleteAvatarParamSchema),
    async (c) => {
        const { id } = c.req.valid("param")

        const headerValue = c.req.header("Authorization")

        if (!headerValue?.startsWith("Bearer")) {
            return c.body(null, 401)
        }

        const supabase = c.get("supabase")

        const token = getToken(headerValue)

        const { data: userData, error: userError } =
            await supabase.auth.getUser(token)

        if (userError) {
            return c.body(null, 401)
        }

        const { error, notFound } = await deleteAvatar(
            {
                user_id: id,
                bucket: "users",
            },
            supabase,
        )

        if (notFound) {
            return c.body(null, 404)
        }

        if (error) {
            return c.json(error, 500)
        }

        return c.body(null, 204)
    },
)
