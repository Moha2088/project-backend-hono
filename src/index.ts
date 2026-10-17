import { Hono } from "hono"
import { supabaseMiddleware } from "./auth/supabase.middleware"
import { AppEnv } from "./env"
import { secureHeaders } from "hono/secure-headers"
import { Scalar } from "@scalar/hono-api-reference"
import { userRouter } from "./routes/users/route"
import { authRouter } from "./routes/auth/route"
import { notFoundMiddleware } from "./auth/notFound.middleware"
import { projectRouter } from "./routes/projects/route"
import { organisationRouter } from "./routes/organisations/route"

const app = new Hono<AppEnv>().basePath("/api/v1")
app.use("*", supabaseMiddleware())
app.use(secureHeaders())

app.route("/users", userRouter)
app.route("/auth", authRouter)
app.route("/projects", projectRouter)
app.route("/organisations", organisationRouter)

app.get("/docs", Scalar({ url: "/docs" }))

app.get("/", (c) => {
    return c.text("Hello Hono!")
})

app.notFound(notFoundMiddleware)

export default app
