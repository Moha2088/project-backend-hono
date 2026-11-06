import { createAdminClient, createAnonClient } from "./supabaseClient"

// The login endpoint validates the password with the same schema as registration:
// at least 8 characters with an uppercase letter, a lowercase letter, a number and
// a special character.
export const TEST_PASSWORD = "TestPassw0rd!"

export interface TestUser {
    id: string
    email: string
    password: string
    accessToken: string
}

/**
 * Creates a confirmed user through the admin API (which does not sign them in)
 * and then signs in through the publishable-key client, because the API expects
 * a Bearer token produced by the normal sign-in flow.
 */
export const createTestUser = async (email?: string): Promise<TestUser> => {
    const address = email ?? `test-${crypto.randomUUID()}@test.local`

    const admin = createAdminClient()

    const { data, error } = await admin.auth.admin.createUser({
        email: address,
        password: TEST_PASSWORD,
        email_confirm: true,
    })

    if (error) {
        throw new Error(`Could not create test user: ${error.message}`)
    }

    const { data: signInData, error: signInError } =
        await createAnonClient().auth.signInWithPassword({
            email: address,
            password: TEST_PASSWORD,
        })

    if (signInError || !signInData.session) {
        throw new Error(
            `Could not sign in test user: ${signInError?.message ?? "no session returned"}`,
        )
    }

    return {
        id: data.user.id,
        email: address,
        password: TEST_PASSWORD,
        accessToken: signInData.session.access_token,
    }
}
