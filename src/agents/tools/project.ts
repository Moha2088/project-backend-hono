import { tool } from "@openai/agents"
import {
    createProjectToolSchema,
    getOrganisationProjectsToolSchema,
} from "./schema"
import { AgentContext } from "../context"
import { createProject, getProjects } from "../../services/projectService"

export const createProjectTool = tool<
    typeof createProjectToolSchema,
    AgentContext
>({
    name: "create_project_tool",
    description: "Creates a project",
    parameters: createProjectToolSchema,
    async execute(
        { name, description, start_date, end_date, organisation_id },
        runContext,
    ) {
        if (!runContext) {
            return "No context provided"
        }

        const { supabase, user_id } = runContext.context

        const result = await createProject(
            {
                name,
                description,
                start_date,
                end_date,
                organisation_id,
                user_id,
            },
            supabase,
        )

        if (!result.ok) {
            return result.message
        }

        return result.data
    },
})

export const getProjectsTool = tool<
    typeof getOrganisationProjectsToolSchema,
    AgentContext
>({
    name: "get_organisation_projects_tool",
    description: "Gets all projects for a users organisation",
    parameters: getOrganisationProjectsToolSchema,
    async execute({ organisation_id: organisationid }, runContext) {
        if (!runContext) {
            return "Run context not found"
        }

        const { supabase } = runContext.context

        const { data, error } = await getProjects(
            { organisation_id: organisationid },
            supabase,
        )

        if (error) {
            return `Error fetching projects: ${error.message}`
        }

        return data
    },
})
