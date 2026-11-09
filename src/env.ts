import { getContext } from "hono/context-storage"

export type SupabaseBindings = {
    SUPABASE_URL: string
    SUPABASE_PUBLISHABLE_KEY: string
    SUPABASE_SECRET_KEY: string
    SIGNED_URL_EXPIRATION: string
    USERS_BUCKET: string
    PROJECTS_BUCKET: string
    OPENAI_API_KEY: string
    SENTRY_DSN: string
}

export type AppEnv = {
    Bindings: SupabaseBindings
}

export function getEnv(key: keyof SupabaseBindings): string {
    return getContext<AppEnv>().env[key]
}
