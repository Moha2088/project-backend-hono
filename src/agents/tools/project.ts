import { tool } from "@openai/agents"
import {
    createProjectToolSchema,
    getOrganisationProjectsToolSchema,
} from "./schema"
import { AgentContext } from "../context"
import { getState } from "../../utils/projects/getState"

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

        console.log(runContext)

        const { supabase, user_id } = runContext.context

        const { data: orgUserData, error: orgUserErr } = await supabase
            .from("organisation_user")
            .select()
            .eq("user_id", user_id)
            .single()

        if (orgUserErr) {
            return "User is not in an organisation"
        }

        if (orgUserData.organisation_id !== organisation_id) {
            return "User is not part of this organisation"
        }

        const state = getState({
            start_date: new Date(start_date),
            end_date: new Date(end_date),
        })

        const { data: projectData, error: projectErr } = await supabase
            .from("project")
            .insert({
                name,
                description,
                start_date,
                end_date,
                state,
                organisation_id,
            })
            .eq("organisation_id", organisation_id)
            .select("id")
            .single()

        const { data, error } = await supabase.from("project_user").insert({
            project_id: projectData!.id,
            user_id,
        })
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

        console.log("Got context", runContext)

        const { supabase } = runContext.context

        const { data, error } = await supabase
            .from("project")
            .select()
            .eq("organisation_id", organisationid)

        if (error) {
            return `Error fetching projects: ${error.message}`
        }

        return data
    },
})
