import { Hono } from "hono"
import { AppEnv } from "../../env"
import { postOrganisationSchema } from "./schema"
import { zValidator } from "@hono/zod-validator"
import { getToken } from "../../utils/auth/getToken"

export const organisationRouter = new Hono<AppEnv>()

organisationRouter.post(
    "/",
    zValidator("json", postOrganisationSchema),
    async (c) => {
        const { name } = c.req.valid("json")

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
            .insert({ name })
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

        return c.json(null, 201)
    },
)

organisationRouter.get("/:id")
