import { Hono, NotFoundHandler } from "hono";
import { AppEnv } from "../env";

export const notFoundMiddleware: NotFoundHandler<AppEnv> = (c) => {
    return c.json({
        code: "NOT_FOUND",
        path: c.req.path,
    })
}