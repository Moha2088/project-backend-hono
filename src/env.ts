export type SupabaseBindings = {
  SUPABASE_URL: string
  SUPABASE_PUBLISHABLE_KEY: string
  SUPABASE_SERVICE_ROLE_KEY: string
}

export type AppEnv = {
  Bindings: SupabaseBindings
}