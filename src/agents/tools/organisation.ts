import { tool } from "@openai/agents";
import { createOrganisationToolSchema } from "./schema";
import { AgentContext } from "../context";
import z from "zod";


export const createOrganisationTool = tool<typeof createOrganisationToolSchema, AgentContext>({
    name: "create_organisation_tool",
    description: "Creates an organisation and assigns the user to it",
    parameters: createOrganisationToolSchema,
    async execute({ name, description }, runContext) {
        console.log("")
        
        if(!runContext) {
            return "No context found!"
        }

        const { supabase } = runContext.context

        const { data: organisationData, error: insertErr } = await supabase
            .from("organisation")
            .insert({
                name,
                description
            })
            .select("id")
            .maybeSingle()

        const { data: userData, error: userErr } = await supabase.auth.getUser()

        if (userErr) {
            return "User Not Found"
        }

        const { data, error } = await supabase
            .from("organisation_user")
            .insert({
                user_id: userData.user?.id,
                organisation_id: organisationData?.id
            })

        console.log(error)
    }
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

        const { data: orgData, error: orgError } = await supabase
            .from("organisation_user")
            .select(`
                user_id,
                organisation_id,
                o:organisation(
                    name,
                    description
                )`
            )
            .eq("user_id", user_id)
        
        if (orgError) {
            return "User is not in an organisation"
        }
        
        return orgData
    }
})