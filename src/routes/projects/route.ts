import { Hono } from "hono"
import { AppEnv } from "../../env"
import { zValidator } from "@hono/zod-validator"
import {
    getFileSchema,
    postProjectParamSchema,
    postProjectSchema,
} from "./schema"
import { State } from "./types"
import { getState } from "../../utils/projects/getState"
import { ContentfulStatusCode } from "hono/utils/http-status"
import { getToken } from "../../utils/auth/getToken"

export const projectRouter = new Hono<AppEnv>()
projectRouter.use(async (c, next) => {
    const supabase = c.get("supabase")
    const user = await supabase.auth.getUser()

    if (!user) {
        return c.body(null, 401)
    }

    return next()
})

projectRouter.post(
    "/:organisation_id",
    zValidator("json", postProjectSchema),
    zValidator("param", postProjectParamSchema),
    async (c) => {
        const { name, description, start_date, end_date } = c.req.valid("json")
        const { organisation_id } = c.req.valid("param")

        const headerValue = c.req.header("Authorization")

        if (!headerValue || !headerValue.startsWith("Bearer")) {
            return c.body(null, 401)
        }

        const token = getToken(headerValue)

        const supabase = c.get("supabase")

        const state: State = getState({
            start_date,
            end_date,
        })

        const { data: userData, error: userErr } =
            await supabase.auth.getUser(token)

        if (userErr) {
            return c.json(userErr, userErr.status as ContentfulStatusCode)
        }

        const { data: orgUserData, error: orgUserErr } = await supabase
            .from("organisation_user")
            .select()
            .eq("user_id", userData.user.id)
            .single()

        if (orgUserErr) {
            return c.json(orgUserErr, 404)
        }

        if (orgUserData.organisation_id !== organisation_id) {
            return c.json(null, 403)
        }

        const { data: projectData, error: projectErr } = await supabase
            .from("project")
            .insert({
                name,
                description,
                start_date: start_date.toISOString(),
                end_date: end_date.toISOString(),

                state,
                organisation_id,
            })
            .eq("organisation_id", organisation_id)
            .select("id")
            .single()

        const { data, error } = await supabase.from("project_user").insert({
            project_id: projectData!.id,
            user_id: userData.user.id,
        })

        if (error) {
            return c.json(error, 500)
        }

        return c.body(null, 201)
    },
)

projectRouter.post("/upload", async (c) => {
    const headerValue = c.req.header("Authorization")

    if (!headerValue?.startsWith("Bearer")) {
        return c.body(null, 401)
    }

    const supabase = c.get("supabase")

    const body = await c.req.parseBody()

    const file = body["file"]

    if (!(file instanceof File)) {
        return c.text("File is required!")
    }

    const { data: userData, error: userError } = await supabase.auth.getUser()

    if (userError) {
        return c.json(userError)
    }

    const filePath = `${userData.user?.id}/${file.name}`

    const { data, error } = await supabase.storage
        .from(c.env.PROJECTS_BUCKET)
        .upload(filePath, file)

    if (error) {
        return c.json(error, error.status as ContentfulStatusCode)
    }

    return c.body(null, 204)
})

projectRouter.get("/image", zValidator("json", getFileSchema), async (c) => {
    const { file_path } = c.req.valid("json")

    const headerValue = c.req.header("Authorization")

    if (!headerValue?.startsWith("Bearer")) {
        return c.body(null, 401)
    }

    const supabase = c.get("supabase")

    const expiresIn = Number(c.env.SIGNED_URL_EXPIRATION ?? "3600")

    const { data, error } = await supabase.storage
        .from(c.env.PROJECTS_BUCKET)
        .createSignedUrl(file_path, expiresIn)

    if (error) {
        return c.json(error)
    }

    if (!data?.signedUrl) {
        return c.text("Could not create public url")
    }

    return c.json({
        signedUrl: data.signedUrl,
    })
})
