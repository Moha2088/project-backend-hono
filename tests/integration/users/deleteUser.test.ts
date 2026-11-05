import { describe, expect, test } from "bun:test"
import { createTestUser } from "../../helpers/testUser"
import { apiRequest } from "../../helpers/createTestApp"



describe("DELETE /users/:id", () => {
    test("should delete user when user exists", async() => {
        const { id, accessToken } = await  createTestUser()

        const response = await apiRequest(`/api/v1/users/${id}`, {
            method: "DELETE",
            headers: {
                "Authorization": `Bearer ${accessToken}`
            }
        })

        console.log(response)

        expect(response.status).toBe(204)
    })
})