import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "../../supabase/types/database.types";

export type AgentContext = {
    supabase: SupabaseClient<Database>
    user_id: string
}