import { Hono } from "hono";
import { AppEnv } from "../../env";
import { zValidator } from "@hono/zod-validator";
import { deleteUserSchema, getUserSchema, patchUserBodySchema, patchUserParamSchema } from "./schema";
import { getToken } from "../../utils/auth/getToken";

export const userRouter = new Hono<AppEnv>()

userRouter.get("/:id", zValidator("param", getUserSchema), async(c) => {
    const { id } = c.req.valid("param")

    const supabase = c.get("supabase")

    const { data, error } = await supabase.auth.admin.getUserById(id)

    if(error) {
        return c.json(error)
    }

    return c.json({
        id: data.user.id,
        email: data.user.email,
        role: data.user.role
    })
})

interface PatchUser {
    email: string
    name: string
    password: string
}


userRouter.patch("/:id", zValidator("json", patchUserBodySchema), zValidator("param", patchUserParamSchema), async(c) => {
    const { email, name, password } = c.req.valid("json")

    const updates: Partial<PatchUser> = { }

    if(email) updates.email = email
    if(name) updates.name = name
    if(password) updates.password = password

    const supabase = c.get("supabase")

    const { error } = await supabase.auth.updateUser(updates)

    if(error) {
        return c.json(error)
    }

    return c.body(null, 204)
})


userRouter.delete("/:id", zValidator("param", deleteUserSchema), async(c) => {
    const { id } = c.req.valid("param")

    const headerValue = c.req.header("Authorization")

    if(!headerValue || headerValue.startsWith("Bearer")) {
        return c.body(null, 401)
    }

    const token = getToken(headerValue)

    const supabase = c.get("supabase")

    const { error } = await supabase.auth.admin.getUserById(id)

    if(error) {
        return c.json(error)
    }

    const { data, error: deleteError } = await supabase.auth.admin.deleteUser(id)

    if(deleteError) {
        return c.json(deleteError)
    }

    return c.body(null, 204)
})

userRouter.post("/upload", async (c) => {

    const headerValue = c.req.header("Authorization")

    if (!headerValue || !headerValue.startsWith("Bearer")) {
        return c.body(null, 401)
    }

    const supabase = c.get("supabase")

    const token = getToken(headerValue)

    const { data: userData, error: userError } = await supabase.auth.getUser(token)

    if (userError) {
        return c.body(null, 401)
    }

    const body = await c.req.parseBody()
    const file = body["file"]

    if (!(file instanceof File)) {
        return c.text("File is required", 400)
    }

    const currentUserId = userData.user.id

    const { data, error } = await supabase
        .storage
        .from(c.env.USERS_BUCKET)
        .upload(`${currentUserId}/${file.name}`, file)

    if (error) {
        return c.json(error)
    }

    const { error: saveErr } = await supabase
        .from("public.profiles")
        .insert({
            file_path: data.fullPath
        })

    if (saveErr) {
        return c.json(error)
    }

    return c.body(null, 201)
})


userRouter.get("/avatar", async (c) => { 
    const headerValue = c.req.header("Authorization")

    if (!headerValue || !headerValue.startsWith("Bearer")) {
        return c.body(null, 401)
    }

    const supabase = c.get("supabase")

    const token = getToken(headerValue)

    const { data: userData, error: userError } = await supabase.auth.getUser(token)

    if (userError) {
        return c.body(null, 401)
    }

    const { data: path, error: err } = await supabase
        .from("public.profiles")
        .select("file_path")
        .eq("id", userData.user.id)

    if (err) {
        console.log("Err")
        return c.json(err)
    }

    // const { data, error } = await supabase
    //     .storage
    //     .from(c.env.USERS_BUCKET)
    //     .createSignedUrl(, expiresIn)
    // 
    return c.json({
        id: userData.user.id,
        path: path
    })
})