import type { Supabase } from "../../supabase/types/supabase"
import { getState } from "../utils/projects/getState"

interface CreateProjectParams {
    name: string
    description: string
    start_date: Date | string
    end_date: Date | string
    organisation_id: number
    user_id: string
}

interface GetProjectsParams {
    organisation_id: number
}

interface UploadProjectFileParams {
    user_id: string
    file: File
    bucket: string
}

interface GetProjectFileUrlParams {
    file_path: string
    expiresIn: number
    bucket: string
}

export type CreateProjectResult =
    | { ok: true; data: { id: number } }
    | {
          ok: false
          error: unknown
          status: 403 | 404 | 500
          message: string
      }

export async function createProject(
    params: CreateProjectParams,
    supabase: Supabase,
): Promise<CreateProjectResult> {
    const { name, description, organisation_id, user_id } = params
    const startDate = new Date(params.start_date)
    const endDate = new Date(params.end_date)

    const { data: orgUserData, error: orgUserErr } = await supabase
        .from("organisation_user")
        .select()
        .eq("user_id", user_id)
        .single()

    if (orgUserErr) {
        return {
            ok: false,
            error: orgUserErr,
            status: 404,
            message: "User is not in an organisation",
        }
    }

    if (orgUserData.organisation_id !== organisation_id) {
        return {
            ok: false,
            error: null,
            status: 403,
            message: "User is not part of this organisation",
        }
    }

    const state = getState({
        start_date: startDate,
        end_date: endDate,
    })

    const { data: projectData, error: projectErr } = await supabase
        .from("project")
        .insert({
            name,
            description,
            start_date: startDate.toISOString(),
            end_date: endDate.toISOString(),
            state,
            organisation_id,
        })
        .select("id")
        .single()

    if (projectErr) {
        return {
            ok: false,
            error: projectErr,
            status: 500,
            message: `Error creating project: ${projectErr.message}`,
        }
    }

    const { error } = await supabase.from("project_user").insert({
        project_id: projectData.id,
        user_id,
    })

    if (error) {
        return {
            ok: false,
            error,
            status: 500,
            message: `Error creating project: ${error.message}`,
        }
    }

    return { ok: true, data: { id: projectData.id } }
}

export async function getProjects(
    params: GetProjectsParams,
    supabase: Supabase,
) {
    return await supabase
        .from("project")
        .select()
        .eq("organisation_id", params.organisation_id)
}

export async function uploadProjectFile(
    params: UploadProjectFileParams,
    supabase: Supabase,
) {
    const { user_id, file, bucket } = params
    const filePath = `${user_id}/${file.name}`

    return await supabase.storage.from(bucket).upload(filePath, file)
}

export async function getProjectFileUrl(
    params: GetProjectFileUrlParams,
    supabase: Supabase,
) {
    const { file_path, expiresIn, bucket } = params

    return await supabase.storage
        .from(bucket)
        .createSignedUrl(file_path, expiresIn)
}
