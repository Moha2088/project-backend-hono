import { describe, expect, test } from "bun:test"
import { createTestUser } from "../../helpers/testUser"
import { apiRequest } from "../../helpers/createTestApp"
import { password } from "bun"
import { createAdminClient } from "../../helpers/supabaseClient"
import { email } from "zod"

describe("PATCH /users/:id", () => {
    // test("should patch user when user exists", async() => {
    //     const { id, accessToken } = await createTestUser()

    //     const response = await apiRequest(`/api/v1/users/${id}`, {
    //         method: "PATCH",
    //         headers: {
    //             "Authorization": `Bearer ${accessToken}`
    //         },
    //         body: {
    //             email :"updated@example.com",
    //             password: "Updatedpass123_",
    //         }
    //     })

    //     const adminClient = createAdminClient()

    //     console.log(response)

    //     expect(response.status).toBe(204)
    // })

    test("should return 403 when user tries to patch another user", async() => {
        const { id, accessToken } = await createTestUser()

        const { accessToken: otherToken } = await createTestUser()
        
        const response = await apiRequest(`/api/v1/users/${id}`, {
            method: "PATCH",
            headers: {
                "Authorization": `Bearer ${otherToken}`
            },
            body: {
                email: "updated@example.com",
                password: "Updatedpass123_"
            }
        })

        expect(response.status).toBe(403)
    })
})