import { describe, expect, test } from "bun:test"
import { createTestUser } from "../../helpers/testUser"
import { apiRequest } from "../../helpers/createTestApp"
import { password } from "bun"
import { createAdminClient } from "../../helpers/supabaseClient"

describe("PATCH /users/:id", () => {
    test("should patch user when user exists", async() => {
        const { id, accessToken } = await createTestUser()

        const response = await apiRequest(`/api/v1/users/${id}`, {
            method: "PATCH",
            headers: {
                "Authorization": `Bearer ${accessToken}`
            },
            body: {
                email: "updated@example.com",
                password: "Updatedpass123_"
            }
        })


        const adminClient = createAdminClient()

        const user = await adminClient.auth.admin.getUserById(id)

        expect(user.data.user?.email).toBe("updated@example.com")
        expect(response.status).toBe(204)
    })
})