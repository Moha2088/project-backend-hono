import { Hono, type Context } from "hono"
import type { AppEnv } from "../../env"
import {
    patchOrganisationBodySchema,
    patchOrganisationParamSchema,
    postOrganisationSchema,
} from "./schema"
import { zValidator } from "@hono/zod-validator"
import { getToken } from "../../utils/auth/getToken"
import {
    createOrganisation,
    getUserOrganisations,
    updateOrganisation,
} from "../../services/organisationService"
import { getAuthenticatedUser } from "../../services/authService"
import * as Sentry from "@sentry/cloudflare"

export const organisationRouter = new Hono<AppEnv>()

organisationRouter.post(
    "/",
    zValidator("json", postOrganisationSchema),
    async (c) => {
        const { name, description } = c.req.valid("json")

        const headerValue = c.req.header("Authorization")

        if (!headerValue?.startsWith("Bearer")) {
            return c.body(null, 401)
        }

        const supabase = c.get("supabase")

        const token = getToken(headerValue)

        const { data: userData, error: userError } = await getAuthenticatedUser(
            token,
            supabase,
        )

        if (userError) {
            return c.body(null, 401)
        }

        try {
            await createOrganisation(
                {
                    name,
                    description,
                    user_id: userData.user.id,
                },
                supabase,
            )
        } catch (err) {
            return c.json(err, 500)
        }

        return c.body(null, 201)
    },
)

organisationRouter.get("/me", async (c: Context<AppEnv>) => {
    const headerValue = c.req.header("Authorization")

    if (!headerValue?.startsWith("Bearer")) {
        return c.body(null, 401)
    }

    const supabase = c.get("supabase")

    const spanRes = await Sentry.startSpan(
        { name: "validation-span", op: "auth" },
        async () => {
            const token = getToken(headerValue)

            const { data, error } = await getAuthenticatedUser(token, supabase)

            if (error) {
                return null
            }

            return { user_id: data.user.id }
        },
    )

    if (!spanRes) {
        return c.body(null, 401)
    }

    const { data, error } = await getUserOrganisations(
        { user_id: spanRes.user_id },
        supabase,
    )

    if (error) {
        return c.json(error)
    }

    if (!data || data.length === 0) {
        return c.body(null, 404)
    }

    return c.json(data)
})

organisationRouter.patch(
    "/:id",
    zValidator("param", patchOrganisationParamSchema),
    zValidator("json", patchOrganisationBodySchema),
    async (c) => {
        const { id } = c.req.valid("param")
        const { name, description } = c.req.valid("json")

        const headerValue = c.req.header("Authorization")

        if (!headerValue?.startsWith("Bearer")) {
            return c.body(null, 401)
        }

        const supabase = c.get("supabase")

        const token = getToken(headerValue)

        const { error: userError } = await getAuthenticatedUser(token, supabase)

        if (userError) {
            return c.body(null, 401)
        }

        const { error } = await updateOrganisation(
            { id, name, description },
            supabase,
        )

        if (error) {
            return c.json(error)
        }

        return c.body(null, 204)
    },
)
