import { Hono } from "hono";
import { AppEnv } from "../../env";
import { getAgent } from "../../agents/agent";
import { run } from "@openai/agents";
import { AgentContext } from "../../agents/context";

export const agentRouter = new Hono<AppEnv>()

agentRouter.post("/", async (c) => {
    const agent = getAgent()

    const supabase = c.get("supabase")
    
    const result = await run<typeof agent, AgentContext>(agent, "Create a project for me", {
        context: {
            userId: "e1d81c11-a040-4d8a-974d-786c0250c3d3",
            supabase,
            toolInput: {
                name: "Protectorate",
                description: "Earth's galactic force for defending against Mars and space",
                start_date: new Date(628021800000),
                end_date: new Date(638021800000)
            }
        }
    })
    console.log(result.finalOutput)
})