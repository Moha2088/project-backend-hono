import { Hono } from "hono";
import { AppEnv } from "../../env";
import { zValidator } from "@hono/zod-validator";
import { getFileSchema, postProjectSchema } from "./schema";
import { email } from "zod";
import { State } from "./types";
import { getState } from "../../utils/projects/getState";


export const projectRouter = new Hono<AppEnv>()
projectRouter.use(async (c, next) => {
    const supabase = c.get("supabase")
    const user = await supabase.auth.getUser()
   
    if (!user) {
       return c.body(null, 401)
    } 
    
    return next()
})

projectRouter.post("/", zValidator("json", postProjectSchema), async(c) => {
    const { name, description, start_date, end_date } = c.req.valid("json")

    const headerValue = c.req.header("Authorization")

    if(!headerValue || !headerValue.startsWith("Bearer")) {
        return c.body(null, 401)
    }

    const supabase = c.get("supabase")

    const state: State = getState({
        start_date,
        end_date
    })

    const { data, error } = await supabase
        .from("public.projects")
        .insert({ 
            name,
            email,
            description,
            start_date,
            end_date,
            state
        })

    if(error) {
        return c.json(error)
    }

    return c.body(null, 201)
})


projectRouter.post("/upload", async(c) => {   
    const headerValue = c.req.header("Authorization")

    if(!headerValue || !headerValue.startsWith("Bearer")) {
        return c.body(null, 401)
    }

    const supabase = c.get("supabase")

    const body = await c.req.parseBody()

    const file = body["file"]

    if(!(file instanceof File)) {
        return c.text("File is required!")
    }

    const { data:userData, error:userError } = await supabase.auth.getUser()

    if(userError) {
        return c.json(userError)
    }
    const filePath = `${userData.user?.id}/${file.name}`

    const { data, error } = await supabase
        .storage
        .from(c.env.PROJECTS_BUCKET)
        .upload(filePath, file)

    if(error) {
        return c.json(error)
    }

    console.log("Full Path: " + data.fullPath)

    return c.json(file)
})


projectRouter.get("/image", zValidator("json", getFileSchema), async(c) => {

    const { file_path } = c.req.valid("json")
    
    const headerValue = c.req.header("Authorization")

    if (!headerValue || !headerValue.startsWith("Bearer")) {
        return c.body(null, 401)
    }

    const supabase = c.get("supabase")

    const expiresIn = parseInt(c.env.SIGNED_URL_EXPIRATION ?? "3600")

    const { data, error } = await supabase.storage
        .from(c.env.PROJECTS_BUCKET)
        .createSignedUrl(file_path, expiresIn)

    if (error) {
        return c.json(error)
    }
    
    if(!data?.signedUrl) {
        return c.text("Could not create public url")
    }

    return c.json({
        signedUrl: data.signedUrl
    })
})