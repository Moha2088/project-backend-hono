import type { Supabase } from "../../supabase/types/supabase"

interface UpdateUserParams {
    email?: string
    name?: string
    password?: string
}

interface UploadAvatarParams {
    user_id: string
    file: File
    bucket: string
}

interface GetAvatarParams {
    user_id: string
    bucket: string
    expiresIn: number
}

interface DeleteAvatarParams {
    user_id: string
    bucket: string
}

export async function getUserProfile(token: string, supabase: Supabase) {
    const { data, error } = await supabase.auth.getUser(token)

    if (error || !data.user) {
        return { data: null, error }
    }

    return {
        data: {
            id: data.user.id,
            email: data.user.email,
            role: data.user.role,
        },
        error: null,
    }
}

export async function updateUser(params: UpdateUserParams, supabase: Supabase) {
    const updates: { email?: string; password?: string } = {}
    const metaDataUpdates: { name?: string } = {}

    if (params.email) updates.email = params.email
    if (params.password) updates.password = params.password
    if (params.name) metaDataUpdates.name = params.name

    return await supabase.auth.updateUser({
        ...updates,
        data: metaDataUpdates,
    })
}

export async function deleteUser(id: string, supabase: Supabase) {
    return await supabase.auth.admin.deleteUser(id)
}

export async function uploadAvatar(
    params: UploadAvatarParams,
    supabase: Supabase,
) {
    const { user_id, file, bucket } = params
    const filePath = `${user_id}/avatars/${file.name}`

    const { data, error: uploadError } = await supabase.storage
        .from(bucket)
        .upload(filePath, file)

    if (uploadError) {
        return { data: null, error: uploadError }
    }

    const { error } = await supabase
        .from("profiles")
        .update({
            file_path: data.path,
        })
        .eq("user_id", user_id)

    return { data, error }
}

export async function getAvatarUrl(
    params: GetAvatarParams,
    supabase: Supabase,
) {
    const { user_id, bucket, expiresIn } = params

    const { data: fileData, error: profileError } = await supabase
        .from("profiles")
        .select("file_path")
        .eq("user_id", user_id)
        .maybeSingle()

    if (profileError) {
        return { data: null, error: profileError }
    }

    if (!fileData?.file_path) {
        return { data: null, error: null }
    }

    return await supabase.storage
        .from(bucket)
        .createSignedUrl(fileData.file_path, expiresIn)
}

export async function deleteAvatar(
    params: DeleteAvatarParams,
    supabase: Supabase,
) {
    const { user_id, bucket } = params

    const { data: fileData } = await supabase
        .from("profiles")
        .select("file_path")
        .eq("user_id", user_id)
        .maybeSingle()

    if (!fileData) {
        return { data: null, error: null, notFound: true }
    }

    const { error: storageError } = await supabase.storage
        .from(bucket)
        .remove([fileData.file_path ?? ""])

    if (storageError) {
        return { data: null, error: storageError, notFound: false }
    }

    const { error } = await supabase
        .from("profiles")
        .update({
            file_path: null,
        })
        .eq("user_id", user_id)

    return { data: null, error, notFound: false }
}
