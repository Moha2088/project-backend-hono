import { Agent, OpenAIResponsesModel, run } from "@openai/agents"
import { OpenAI } from "openai"
import { getEnv, type AppEnv } from "../env"
import { createProjectTool, getProjectsTool } from "./tools/project"
import { getTasksTool } from "./tools/task"
import { createOrganisationTool } from "./tools/organisation"

const instructions = `You are a helpful assistant that can not only answer questions about the platform, but also help the user create, update and delete projects. 
    Do not answer questions unrelated to the platform`

export const createAgent = (apiKey: string) =>
    new Agent({
        name: "Project AI assistant",
        instructions,
        model: new OpenAIResponsesModel(new OpenAI({ apiKey }), "gpt-4o"),
        tools: [
            createProjectTool,
            getProjectsTool,
            getTasksTool,
            createOrganisationTool,
        ],
    })

export const getAgent = () => {
    const apiKey = getEnv("OPENAI_API_KEY")
    return createAgent(apiKey)
}

export const runAgent = (input: string) => run(getAgent(), input)

if (import.meta.main) {
    const apiKey = getEnv("OPENAI_API_KEY")

    if (!apiKey) {
        throw new Error("OPENAI_API_KEY is not set")
    }
}
