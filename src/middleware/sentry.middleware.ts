import type { Hono } from "hono";
import { getEnv, type AppEnv } from "../env";
import { sentry } from "@sentry/hono/cloudflare";

export const sentryPlugin = (app: Hono<AppEnv>) => {
    return sentry(app, (env) => ({
        dsn: env.SENTRY_DSN,
        tracesSampleRate: 1.0
    }))
}
