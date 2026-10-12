import { Hono } from "hono";
import { AppEnv } from "../../env";
import { zValidator } from "@hono/zod-validator";
import { loginSchema, registerSchema } from "./schema";


export const authRouter = new Hono<AppEnv>()

authRouter.post("/register", zValidator("json", registerSchema), async(c) => {
    const { email, name, password } = c.req.valid("json")
    
    const supabase = c.get("supabase")


    const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
            data: { name }
        }
    })

    if (error) {
        return c.json(error)
    }

    return c.json({
        access_token: data.session?.access_token
    })
})

authRouter.post("/login", zValidator("json", loginSchema), async(c) => {
    const { email, password } = c.req.valid("json")

    const supabase = await c.get("supabase")

    const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
    })

    if(error) {
        return c.json(error)
    }


    return c.json({
        access_token: data.session.access_token,
    })
})