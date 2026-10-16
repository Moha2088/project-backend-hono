import { createClient } from "@supabase/supabase-js"

export function createSupabaseClient() {
    return createClient("127.0.0.1:54321", "")
}
