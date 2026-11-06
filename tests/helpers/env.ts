import type { SupabaseBindings } from "../../src/env"

// Defaults of the local Supabase stack (`supabase start`). The publishable and
// secret keys are derived from the default JWT secret, so every local stack
// ships the same ones.
//
// These are deliberately not read from process.env: Bun loads the production
// .env into the environment when running `bun test`, so SUPABASE_URL and
// friends would already point at the hosted project. Override the values below
// with the TEST_SUPABASE_* variables if you run a stack with a custom JWT
// secret.
const LOCAL_SUPABASE_URL = "http://127.0.0.1:54321"
const LOCAL_PUBLISHABLE_KEY = "sb_publishable_ACJWlzQHlZjBrEguHvfOxg_3BJgxAaH"
const LOCAL_SECRET_KEY = "sb_secret_N7UND0UgjKTVK-Uodkm0Hg_xSvEMPvz"

const supabaseUrl = process.env.TEST_SUPABASE_URL ?? LOCAL_SUPABASE_URL

if (!/^(https?:\/\/)?(127\.0\.0\.1|localhost)/.test(supabaseUrl)) {
    throw new Error(
        `Refusing to run tests against "${supabaseUrl}". The test suite only runs against a local Supabase instance.`,
    )
}

export const testEnv: SupabaseBindings = {
    SUPABASE_URL: supabaseUrl,
    SUPABASE_PUBLISHABLE_KEY:
        process.env.TEST_SUPABASE_PUBLISHABLE_KEY ?? LOCAL_PUBLISHABLE_KEY,
    SUPABASE_SECRET_KEY:
        process.env.TEST_SUPABASE_SECRET_KEY ?? LOCAL_SECRET_KEY,
    SIGNED_URL_EXPIRATION: "3600",
    USERS_BUCKET: "users",
    PROJECTS_BUCKET: "projects",
}
