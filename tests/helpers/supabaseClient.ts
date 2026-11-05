import { createClient, type SupabaseClient } from "@supabase/supabase-js"
import type { Database } from "../../supabase/types/database.types"
import { testEnv } from "./env"

const clientOptions = {
    auth: {
        autoRefreshToken: false,
        persistSession: false,
    },
} as const

/**
 * Client that bypasses row level security. Use it to set up and assert on state
 * that the API under test is not allowed to touch.
 */
export const createAdminClient = (): SupabaseClient<Database> =>
    createClient<Database>(
        testEnv.SUPABASE_URL,
        testEnv.SUPABASE_SECRET_KEY,
        clientOptions,
    )

/**
 * Client with no session that is subject to row level security. Use it to sign
 * in and obtain an access token.
 */
export const createAnonClient = (): SupabaseClient<Database> =>
    createClient<Database>(
        testEnv.SUPABASE_URL,
        testEnv.SUPABASE_PUBLISHABLE_KEY,
        clientOptions,
    )

/**
 * Client that is subject to row level security, signed in as the given user.
 */
export const createUserClient = (
    accessToken: string,
): SupabaseClient<Database> =>
    createClient<Database>(
        testEnv.SUPABASE_URL,
        testEnv.SUPABASE_PUBLISHABLE_KEY,
        {
            ...clientOptions,
            global: {
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                },
            },
        },
    )
