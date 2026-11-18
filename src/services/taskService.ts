import type { Supabase } from "../../supabase/types/supabase"

interface GetTasksParams {
    project_id: number
}

export async function getTasks(params: GetTasksParams, supabase: Supabase) {
    const { project_id } = params

    return await supabase.from("task").select().eq("project_id", project_id)
}
