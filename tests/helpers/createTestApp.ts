import { Hono } from "hono"
import { userRouter } from "../../src/routes/users/route"
import { authRouter } from "../../src/routes/auth/route"
import { projectRouter } from "../../src/routes/projects/route"
import { organisationRouter } from "../../src/routes/organisations/route"

export function createTestApp(): Hono {
    const app = new Hono()
    app.route("/users", userRouter)
    app.route("/auth", authRouter)
    app.route("/projects", projectRouter)
    app.route("/organisations", organisationRouter)

    return app
}
