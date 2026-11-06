import { tool } from "@openai/agents"
import { getProjectTasksToolSchema } from "./schema"
import { AgentContext } from "../context"

export const getTasksTool = tool<
    typeof getProjectTasksToolSchema,
    AgentContext
>({
    name: "get_project_tasks_tool",
    description: "Gets all tasks for a project",
    parameters: getProjectTasksToolSchema,
    async execute({ projectId }, runContext) {
        if (!runContext) {
            return "No context provided"
        }

        const { supabase } = runContext.context

        const { data, error } = await supabase
            .from("task")
            .select()
            .eq("project_id", projectId)

        if (error) {
            return `Error fetching tasks: ${error.message}`
        }
    },
})
