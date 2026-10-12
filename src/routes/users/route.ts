import { Hono } from "hono";
import { AppEnv } from "../../env";

export const userRouter = new Hono<AppEnv>()

userRouter.post("/", async(c) => {
    
})