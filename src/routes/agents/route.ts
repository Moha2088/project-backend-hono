import { Hono } from "hono"
import type { AppEnv } from "../../env"
import { zValidator } from "@hono/zod-validator"
import { agentInputSchema } from "./schema"
import type { ContentfulStatusCode } from "hono/utils/http-status"
import { getToken } from "../../utils/auth/getToken"
import { runAgent } from "../../services/agentService"
import OpenAI from "openai"

export const agentRouter = new Hono<AppEnv>()

agentRouter.post(
    "/projects/:organisation_id",
    zValidator("json", agentInputSchema),
    async (c) => {
        const { input } = c.req.valid("json")

        const supabase = c.get("supabase")

        const { data, error } = await supabase.auth.getUser()

        if (error) {
            return c.json(error, error.status as ContentfulStatusCode)
        }

        const client = new OpenAI()

        const { id: conversationId } = await client.conversations.create()

        const output = await runAgent({
            input,
            user_id: data.user.id,
            supabase,
            conversationId,
        })

        return c.json({
            output,
        })
    },
)

agentRouter.post(
    "/organisations",
    zValidator("json", agentInputSchema),
    async (c) => {
        const { input } = c.req.valid("json")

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

        const output = await runAgent({
            input,
            user_id: userData.user.id,
            supabase,
        })

        return c.json({
            output,
        })
    },
)

agentRouter.get(
    "/organisations",
    zValidator("json", agentInputSchema),
    async (c) => {
        const { input } = c.req.valid("json")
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

        const output = await runAgent({
            input,
            user_id: userData.user.id,
            supabase,
        })

        return c.json({
            output,
        })
    },
)
