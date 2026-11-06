import { Hono } from "hono"
import { AppEnv, getEnv } from "../../env"
import { createAgent, getAgent } from "../../agents/agent"
import { Agent, run, RunResult } from "@openai/agents"
import { AgentContext } from "../../agents/context"
import { zValidator } from "@hono/zod-validator"
import { agentInputSchema } from "./schema"
import { ContentfulStatusCode } from "hono/utils/http-status"
import { getToken } from "../../utils/auth/getToken"

export const agentRouter = new Hono<AppEnv>()

agentRouter.post(
    "/projects/:organisation_id",
    zValidator("json", agentInputSchema),
    async (c) => {
        const { input } = c.req.valid("json")

        const agent = getAgent()

        const supabase = c.get("supabase")

        const { data, error } = await supabase.auth.getUser()

        if (error) {
            return c.json(error, error.status as ContentfulStatusCode)
        }

        const result = await run<typeof agent, AgentContext>(agent, input, {
            context: {
                user_id: data.user.id,
                supabase,
            },
        })

        return c.json({
            output: result.finalOutput,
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

        const agent = getAgent()

        const result = await run<typeof agent, AgentContext>(agent, input, {
            context: {
                user_id: userData.user.id,
                supabase,
            },
        })

        return c.json({
            output: result.finalOutput,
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

        const agent = getAgent()

        const result = await run<typeof agent, AgentContext>(agent, input, {
            context: {
                user_id: userData.user.id,
                supabase,
            },
        })

        return c.json({
            output: result.finalOutput,
        })
    },
)
