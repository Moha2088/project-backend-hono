import { describe, expect, test } from "bun:test"
import { apiRequest } from "../../helpers/createTestApp"
import { createTestUser } from "../../helpers/testUser"

describe("POST /api/v1/auth/login", () => {
    test("returns an access token when the user exists", async () => {
        const { email, password } = await createTestUser()

        const response = await apiRequest("/api/v1/auth/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: {
                email,
                password,
            },
        })

        expect(response.status).toBe(200)

        const body = await response.json()

        expect(body.access_token).toBeString()
        expect(body.access_token.length).toBeGreaterThan(0)
    })

    test("returns 400 when user doesn't exist", async () => {
        const response = await apiRequest("/api/v1/auth/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: {
                email: "johndoe@test.com",
                password: "Johndoe123123_",
            },
        })

        const body = await response.json()
        expect(body.status).toBe(400)
        expect(body).not.toContainKey("access_token")
    })
})
