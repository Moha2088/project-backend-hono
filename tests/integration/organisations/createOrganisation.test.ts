import { describe, expect, test } from "bun:test"
import { apiRequest } from "../../helpers/createTestApp"
import { createTestUser } from "../../helpers/testUser"

describe("POST /organisations", () => {
    test("should return 401 Unauthorized when user is not logged in", async () => {
        const response = await apiRequest("/api/v1/organisations", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: {
                name: "Test Organisation",
                description: "Test description",
            },
        })

        expect(response.status).toBe(401)
    })

    test("should create a new organisation when user is logged in", async () => {
        const { accessToken } = await createTestUser()

        const response = await apiRequest("/api/v1/organisations", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${accessToken}`,
            },
            body: {
                name: "Test Organisation",
                description: "Test description",
            },
        })

        expect(response.status).toBe(201)
    })
})
