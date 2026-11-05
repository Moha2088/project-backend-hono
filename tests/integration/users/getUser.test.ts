import { describe, expect, test } from "bun:test"
import { apiRequest } from "../../helpers/createTestApp"
import { createTestUser } from "../../helpers/testUser"

describe("GET /users/:id", () => {
    test("returns the authenticated user", async () => {
        const user = await createTestUser()

        const response = await apiRequest(
            `/api/v1/users/${user.id}`,
            { method: "GET" },
            user.accessToken,
        )

        expect(response.status).toBe(200)
        expect(await response.json()).toEqual({
            id: user.id,
            email: user.email,
            role: "authenticated",
        })
    })

    test("rejects a request without a token", async () => {
        const { id } = await createTestUser()

        const response = await apiRequest(`/api/v1/users/${id}`, {
            method: "GET",
        })

        expect(response.status).toBe(401)
    })
})
