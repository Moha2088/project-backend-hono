import { Hono, type Context } from "hono"
import type { AppEnv } from "../../env"
import {
    patchOrganisationBodySchema,
    patchOrganisationParamSchema,
    postOrganisationSchema,
} from "./schema"
import { zValidator } from "@hono/zod-validator"
import { getToken } from "../../utils/auth/getToken"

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

        const { data: userData, error: userError } =
            await supabase.auth.getUser(token)

        if (userError) {
            return c.body(null, 401)
        }

        const { data: orgData, error: orgError } = await supabase
            .from("organisation")
            .insert({ name, description })
            .select("id")
            .maybeSingle()

        if (orgError) {
            return c.json(orgError)
        }

        const createdOrganisationId = orgData?.id

        const { data, error } = await supabase
            .from("organisation_user")
            .insert({
                organisation_id: createdOrganisationId,
                user_id: userData.user.id,
            })

        if (error) {
            return c.json(error)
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

    const token = getToken(headerValue)

    const { data: userData, error: userError } =
        await supabase.auth.getUser(token)

    if (userError) {
        return c.body(null, 401)
    }

    const { data, error } = await supabase
        .from("organisation_user")
        .select(`
                organisation_id
            `)
        .eq("user_id", userData.user.id)
        .maybeSingle()

    if (error) {
        return c.json(error)
    }

    if (!data?.organisation_id) {
        return c.body(null, 404)
    }

    const { data: orgData, error: orgError } = await supabase
        .from("organisation")
        .select(`
                    name,
                    description,
                    projects:project(
                        id,
                        name,
                    )
                `)
        .eq("id", data.organisation_id)

    return c.json({})
})

interface PatchOrganisationParams {
    name: string
    description: string
}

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

        const { data: userData, error: userError } =
            await supabase.auth.getUser(token)

        if (userError) {
            return c.body(null, 401)
        }

        const updates: Partial<PatchOrganisationParams> = {}

        if (name) updates.name = name
        if (description) updates.description = description

        const { data, error } = await supabase
            .from("organisation")
            .update(updates)
            .eq("id", id)

        if (error) {
            return c.json(error)
        }

        return c.body(null, 204)
    },
)
