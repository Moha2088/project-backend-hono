import type { NotFoundHandler } from "hono"
import type { AppEnv } from "../env"

export const notFoundMiddleware: NotFoundHandler<AppEnv> = (c) => {
    return c.json({
        code: "NOT_FOUND",
        path: c.req.path,
    })
}
