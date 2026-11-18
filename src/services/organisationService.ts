import type { Supabase } from "../../supabase/types/supabase"

interface CreateOrganisationParams {
    name: string
    description: string
    user_id: string
}

interface GetUserOrganisationsParams {
    user_id: string
}

interface UpdateOrganisationParams {
    id: number
    name?: string
    description?: string
}

export async function createOrganisation(
    params: CreateOrganisationParams,
    supabase: Supabase,
) {
    const { name, description, user_id } = params

    const { data: organisationData, error: insertErr } = await supabase
        .from("organisation")
        .insert({
            name,
            description,
        })
        .select("id")
        .maybeSingle()

    const { data, error } = await supabase.from("organisation_user").insert({
        user_id,
        organisation_id: organisationData?.id,
    })
}

export async function getUserOrganisations(
    params: GetUserOrganisationsParams,
    supabase: Supabase,
) {
    const { user_id } = params

    const { data: memberships, error: membershipError } = await supabase
        .from("organisation_user")
        .select("organisation_id")
        .eq("user_id", user_id)

    if (membershipError) {
        return { data: null, error: membershipError }
    }

    const orgIds: number[] = []

    memberships?.forEach((membership) => {
        if (membership.organisation_id !== null) {
            orgIds.push(membership.organisation_id)
        }
    })

    if (orgIds.length === 0) {
        return { data: [], error: null }
    }

    const { data, error } = await supabase
        .from("organisation")
        .select(`
            name,
            description,
            projects:project(
                name,
                description
            )
        `)
        .in("id", orgIds)

    return { data, error }
}

export async function updateOrganisation(
    params: UpdateOrganisationParams,
    supabase: Supabase,
) {
    const { id, name, description } = params
    const updates: Partial<Omit<UpdateOrganisationParams, "id">> = {}

    if (name) updates.name = name
    if (description) updates.description = description

    return await supabase.from("organisation").update(updates).eq("id", id)
}
