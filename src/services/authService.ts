import type { Supabase } from "../../supabase/types/supabase"

interface RegisterUserParams {
    email: string
    name: string
    password: string
}

interface LoginParams {
    email: string
    password: string
}

export async function registerUser(
    params: RegisterUserParams,
    supabase: Supabase,
) {
    const { email, name, password } = params

    return await supabase.auth.signUp({
        email,
        password,
        options: {
            data: {
                name,
            },
        },
    })
}

export async function loginUser(params: LoginParams, supabase: Supabase) {
    const { email, password } = params

    return await supabase.auth.signInWithPassword({
        email,
        password,
    })
}

export async function getAuthenticatedUser(token: string, supabase: Supabase) {
    return await supabase.auth.getUser(token)
}

export async function signOut(supabase: Supabase) {
    return await supabase.auth.signOut()
}

export async function resetPassword(email: string, supabase: Supabase) {
    return await supabase.auth.resetPasswordForEmail(email)
}
