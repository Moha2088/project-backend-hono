import z from "zod"
import { postProjectSchema } from "../../routes/projects/schema"

export const getOrganisationProjectsToolSchema = z.object({
    organisation_id: z.number(),
})

export const getProjectTasksToolSchema = z.object({
    projectId: z.number(),
})

export const createProjectToolSchema = postProjectSchema.extend({
    start_date: z.string(),
    end_date: z.string(),
    organisation_id: z.number(),
})

export const createOrganisationToolSchema = z.object({
    name: z.string(),
    description: z.string(),
})
