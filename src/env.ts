export type SupabaseBindings = {
    SUPABASE_URL: string
    SUPABASE_PUBLISHABLE_KEY: string
    SUPABASE_SECRET_KEY: string
    SIGNED_URL_EXPIRATION: string
    USERS_BUCKET: string
    PROJECTS_BUCKET: string
}

export type AppEnv = {
    Bindings: SupabaseBindings
}
