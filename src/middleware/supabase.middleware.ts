import { createServerClient, parseCookieHeader } from "@supabase/ssr"
import { createClient, SupabaseClient } from "@supabase/supabase-js"
import type { Context, MiddlewareHandler } from "hono"
import { setCookie } from "hono/cookie"
import type { CookieOptions } from "hono/utils/cookie"
import { AppEnv, SupabaseBindings } from "../env"
import type { Database } from "../../supabase/types/database.types"

declare module "hono" {
    interface ContextVariableMap {
        supabase: SupabaseClient<Database>
    }
}

export const getSupabase = (c: Context<AppEnv>) => {
    return c.get("supabase")
}

export const getSupabaseAdmin = (c: Context<AppEnv>) => {
    const supabaseEnv = c.env

    const supabaseAdmin = createClient<Database>(
        supabaseEnv.SUPABASE_URL,
        supabaseEnv.SUPABASE_SECRET_KEY,
        {
            auth: {
                autoRefreshToken: false,
                persistSession: false,
            },
        },
    )

    return supabaseAdmin
}

export const supabaseMiddleware = (): MiddlewareHandler<AppEnv> => {
    return async (c, next) => {
        const supabaseEnv: SupabaseBindings = c.env
        const supabaseUrl = supabaseEnv.SUPABASE_URL
        const supabasePublishableKey = supabaseEnv.SUPABASE_PUBLISHABLE_KEY

        if (!supabaseUrl) {
            throw new Error("SUPABASE_URL missing!")
        }

        if (!supabasePublishableKey) {
            throw new Error("SUPABASE_PUBLISHABLE_KEY missing!")
        }

        const authorization = c.req.header("Authorization")

        const authorizationOptions = authorization
            ? { global: { headers: { Authorization: authorization } } }
            : {}

        const supabase = createServerClient<Database>(
            supabaseUrl,
            supabasePublishableKey,
            {
                ...authorizationOptions,
                cookies: {
                    getAll() {
                        return parseCookieHeader(c.req.header("Cookie") ?? "")
                    },
                    setAll(cookiesToSet, cacheHeaders) {
                        cookiesToSet.forEach(({ name, value, options }) =>
                            setCookie(c, name, value, options as CookieOptions),
                        )
                        Object.entries(cacheHeaders).forEach(([key, value]) =>
                            c.header(key, value),
                        )
                    },
                },
            },
        )

        c.set("supabase", supabase)

        await next()
    }
}
