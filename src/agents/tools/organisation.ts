import { tool } from "@openai/agents"
import { createOrganisationToolSchema } from "./schema"
import { AgentContext } from "../context"
import z from "zod"
import {
    createOrganisation,
    getUserOrganisations,
} from "../../services/organisationService"

export const createOrganisationTool = tool<
    typeof createOrganisationToolSchema,
    AgentContext
>({
    name: "create_organisation_tool",
    description: "Creates an organisation and assigns the user to it",
    parameters: createOrganisationToolSchema,
    async execute({ name, description }, runContext) {
        console.log("")

        if (!runContext) {
            return "No context found!"
        }

        const { supabase, user_id } = runContext.context

        try {
            await createOrganisation(
                {
                    name,
                    description,
                    user_id,
                },
                supabase,
            )
        } catch (err) {
            return err
        }
    },
})

export const getOrganisationsTool = tool<any, AgentContext>({
    name: "get_organisations_tool",
    description: "Gets all organisations for a user",
    parameters: z.object({}),
    async execute(any, runContext) {
        if (!runContext) {
            return "No context found"
        }

        const { supabase, user_id } = runContext.context

        const { data, error } = await getUserOrganisations(
            { user_id },
            supabase,
        )

        if (error) {
            return "User is not in an organisation"
        }

        return data ?? []
    },
})
