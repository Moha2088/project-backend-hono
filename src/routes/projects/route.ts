import { Hono } from "hono"
import { AppEnv } from "../../env"
import { zValidator } from "@hono/zod-validator"
import {
    getFileSchema,
    postProjectParamSchema,
    postProjectSchema,
} from "./schema"
import { ContentfulStatusCode } from "hono/utils/http-status"
import { getToken } from "../../utils/auth/getToken"
import {
    createProject,
    getProjectFileUrl,
    uploadProjectFile,
} from "../../services/projectService"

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

        const { data: userData, error: userErr } =
            await supabase.auth.getUser(token)

        if (userErr) {
            return c.json(userErr, userErr.status as ContentfulStatusCode)
        }

        const result = await createProject(
            {
                name,
                description,
                start_date,
                end_date,
                organisation_id,
                user_id: userData.user.id,
            },
            supabase,
        )

        if (!result.ok) {
            return c.json(
                result.error ?? null,
                result.status as ContentfulStatusCode,
            )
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

    const { error } = await uploadProjectFile(
        {
            user_id: userData.user.id,
            file,
            bucket: c.env.PROJECTS_BUCKET,
        },
        supabase,
    )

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

    const { data, error } = await getProjectFileUrl(
        {
            file_path,
            expiresIn,
            bucket: c.env.PROJECTS_BUCKET,
        },
        supabase,
    )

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
