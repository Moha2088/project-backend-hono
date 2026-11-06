import { createApp } from "../../src/app"
import { testEnv } from "./env"

export const testApp = createApp()

type CustomRequestInit = Omit<RequestInit, "body"> & {
    body?: object
}

export const apiRequest = (
    path: string,
    init: CustomRequestInit,
    accessToken?: string,
) => {
    const { body } = init

    const headers = new Headers(init.headers)

    if (accessToken) {
        headers.set("Authorization", `Bearer ${accessToken}`)
    }

    return testApp.request(
        path,
        { ...init, headers, body: JSON.stringify(body) },
        testEnv,
    )
}
