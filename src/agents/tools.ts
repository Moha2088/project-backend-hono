import { run, tool } from "@openai/agents"
import { createProjectToolSchema, getOrganisationProjectsToolSchema, getProjectTasksToolSchema } from "./schema"
import { AgentContext } from "./context"


export const createProjectTool = tool<typeof createProjectToolSchema, AgentContext>({
    name: "create_project_tool",
    description: "Creates a project",
    parameters: createProjectToolSchema,
    async execute({ name, description, start_date, end_date }, runContext) {
        if (!runContext) {
            return "No context provided"
        }

        const { supabase } = runContext.context

        const { data, error } = await supabase
            .from("project")
            .insert({
                name,
                description,
                start_date: start_date.toString(),
                end_date: end_date.toString()
            })
    }
})


export const getProjectTasksTool = tool<typeof getProjectTasksToolSchema, AgentContext>({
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
    }
})


export const getOrganisationProjectsTool = tool<typeof getOrganisationProjectsToolSchema, AgentContext>({
    name: "get_organisation_projects_tool",
    description: "Gets all projects for a users organisation",
    parameters: getOrganisationProjectsToolSchema,
    async execute({ organisationid }, runContext) {
        if (!runContext) {
            return "Run context not found"
        }

        const { supabase } = runContext.context

        const { data, error } = await supabase
            .from("project")
            .select()
            .eq("organisation_id", organisationid)

        if(error) {
            return `Error fetching projects: ${error.message}`  
        }

        return data
    }
})