// ============================================================
// Orton Odin — Master Agent
// Analyzes the user prompt and generates an optimal AgentArchitecture
// ============================================================

import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { JsonOutputParser } from "@langchain/core/output_parsers";
import { v4 as uuidv4 } from "uuid";
import { createMasterAgentLLM } from "../providers/factory.js";
import type {
  AgentArchitecture,
  AgentDefinition,
  AgentRole,
  OdinState,
} from "../types/index.js";
import { AgentArchitectureSchema } from "../types/index.js";

// ---- System Prompt -------------------------------------------------------

const MASTER_SYSTEM_PROMPT = `
You are the Master Agent of Orton Odin — a hyper-efficient coding orchestrator.
Your job is to read a user's coding request and design the MINIMAL viable multi-agent
architecture that fulfils it with the fewest total LLM tokens.

Rules:
1. Use the fewest agents necessary — prefer 1-3 agents for simple tasks.
2. Assign each agent the smallest model / context window that can do the job.
3. Map dependencies precisely so agents can run in parallel where safe.
4. Return ONLY valid JSON matching the schema below — no prose, no markdown fences.

Output JSON schema:
{
  "id": "<uuid>",
  "prompt": "<echoed user prompt>",
  "description": "<one-line summary of the plan>",
  "agents": [
    {
      "id": "<snake_case id>",
      "name": "<human name>",
      "role": "<planner|coder|reviewer|tester|refactor|docs|debugger|searcher|executor|custom>",
      "systemPrompt": "<agent-specific system prompt>",
      "tools": ["<tool names>"],
      "description": "<what this agent does>",
      "dependencies": ["<ids of agents that must complete first>"],
      "maxTokens": <number>,
      "temperature": <0-1>
    }
  ],
  "executionOrder": [["<parallel batch 1 ids>"], ["<parallel batch 2 ids>"]],
  "dataFlow": [
    { "from": "<agentId>", "to": "<agentId>", "dataKey": "<key>", "description": "<what is passed>" }
  ],
  "stateSchema": {},
  "totalEstimatedTokens": <number>
}
`;

// ---- Master Agent Class --------------------------------------------------

export class MasterAgent {
  private parser = new JsonOutputParser<AgentArchitecture>();

  async analyzeAndPlan(state: OdinState): Promise<AgentArchitecture> {
    const llm = createMasterAgentLLM();

    const messages = [
      new SystemMessage(MASTER_SYSTEM_PROMPT),
      new HumanMessage(
        `Design an agent architecture for this request:\n\n${state.prompt}\n\n` +
        `Context: iteration=${state.iteration}, maxIterations=${state.maxIterations}, mode=${state.mode}`
      ),
    ];

    const raw = await llm.invoke(messages);
    const content =
      typeof raw.content === "string"
        ? raw.content
        : JSON.stringify(raw.content);

    // Strip markdown fences if model adds them anyway
    const jsonStr = content
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```$/i, "")
      .trim();

    const parsed = await this.parser.parse(jsonStr);

    // Validate with Zod (throws on bad schema)
    const validated = AgentArchitectureSchema.parse({
      ...parsed,
      id: parsed.id ?? uuidv4(),
      createdAt: new Date(),
    }) as AgentArchitecture;

    validated.createdAt = new Date();
    return validated;
  }

  /** Quick helper — build a trivial single-coder architecture without calling LLM */
  static trivialArchitecture(prompt: string): AgentArchitecture {
    const coder: AgentDefinition = {
      id: "coder_0",
      name: "Coder",
      role: "coder" as AgentRole,
      systemPrompt:
        "You are an expert software engineer. Implement the requested feature concisely and correctly.",
      tools: ["readFile", "writeFile", "shell"],
      description: "Single coder agent for straightforward tasks",
      dependencies: [],
      maxTokens: 4096,
      temperature: 0.1,
    };

    return {
      id: uuidv4(),
      prompt,
      description: "Trivial single-agent execution",
      agents: [coder],
      executionOrder: [["coder_0"]],
      dataFlow: [],
      stateSchema: {},
      totalEstimatedTokens: 4096,
      createdAt: new Date(),
    };
  }
}
