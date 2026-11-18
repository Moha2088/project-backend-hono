import { run } from "@openai/agents"
import type { Supabase } from "../../supabase/types/supabase"
import type { AgentContext } from "../agents/context"
import { getAgent } from "../agents/agent"

interface RunAgentParams {
    input: string
    user_id: string
    supabase: Supabase
    conversationId?: string
}

export async function runAgent(params: RunAgentParams) {
    const { input, user_id, supabase, conversationId } = params
    const agent = getAgent()
    const context: AgentContext = { user_id, supabase }

    if (conversationId) {
        const result = await run<typeof agent, AgentContext>(agent, input, {
            context,
            conversationId,
        })
        return result.finalOutput
    }

    const result = await run<typeof agent, AgentContext>(agent, input, {
        context,
    })
    return result.finalOutput
}
