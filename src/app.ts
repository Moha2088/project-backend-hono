import { Hono } from "hono"
import { supabaseMiddleware } from "./middleware/supabase.middleware"
import type { AppEnv } from "./env"
import { secureHeaders } from "hono/secure-headers"
import { Scalar } from "@scalar/hono-api-reference"
import { userRouter } from "./routes/users/route"
import { authRouter } from "./routes/auth/route"
import { notFoundMiddleware } from "./middleware/notFound.middleware"
import { projectRouter } from "./routes/projects/route"
import { organisationRouter } from "./routes/organisations/route"
import { contextStorage } from "hono/context-storage"
import { agentRouter } from "./routes/agents/route"
import { sentryPlugin } from "./middleware/sentry.middleware"
import { cors } from "hono/cors"

export const createApp = () => {
    const app = new Hono<AppEnv>().basePath("/api/v1")
    app.use(sentryPlugin(app))
    app.use("*", supabaseMiddleware())
    app.use(secureHeaders())
    app.use(contextStorage())

    app.use(
        cors({
            origin: "http://localhost:3000",
            allowMethods: ["POST", "PUT", "PATCH", "GET", "DELETE"],
            credentials: true,
        }),
    )

    app.route("/users", userRouter)
    app.route("/auth", authRouter)
    app.route("/projects", projectRouter)
    app.route("/organisations", organisationRouter)
    app.route("/agents", agentRouter)

    app.get("/docs", Scalar({ url: "/docs" }))

    app.get("/", (c) => {
        return c.text("Hello Hono!")
    })

    app.notFound(notFoundMiddleware)

    return app
}
