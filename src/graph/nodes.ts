// ============================================================
// Orton Odin — LangGraph Node Implementations
// Each function is a node in the StateGraph
// ============================================================

import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { v4 as uuidv4 } from "uuid";
import { MasterAgent } from "../agents/master-agent.js";
import { createLLM } from "../providers/factory.js";
import type { AgentResult, OdinMessage, OdinState } from "../types/index.js";

// ---- Helper --------------------------------------------------------------

function now(): Date {
  return new Date();
}

function addMessage(
  messages: OdinMessage[],
  role: OdinMessage["role"],
  content: string,
  agentId?: string
): OdinMessage[] {
  return [
    ...messages,
    { id: uuidv4(), role, content, agentId, timestamp: now() },
  ];
}

// ---- Node: analyzeNode ---------------------------------------------------
// Master agent reads the prompt and generates an AgentArchitecture

export async function analyzeNode(
  state: OdinState
): Promise<Partial<OdinState>> {
  const master = new MasterAgent();
  let architecture = state.architecture;

  try {
    architecture = await master.analyzeAndPlan(state);
  } catch (err) {
    // Fallback to trivial single-agent arch on parse failure
    console.error("[analyzeNode] Master agent failed, using trivial arch:", err);
    architecture = MasterAgent.trivialArchitecture(state.prompt);
  }

  const messages = addMessage(
    state.messages,
    "system",
    `🧠 Master Agent designed architecture: ${architecture.description} (${architecture.agents.length} agents, ~${architecture.totalEstimatedTokens} tokens)`
  );

  return { architecture, status: "planning", messages };
}

// ---- Node: planNode ------------------------------------------------------
// Optionally asks user for clarification before executing

export async function planNode(
  state: OdinState
): Promise<Partial<OdinState>> {
  if (!state.architecture) {
    return { status: "error", error: "No architecture available for planning" };
  }

  const agentList = state.architecture.agents
    .map((a) => `  • ${a.name} (${a.role}): ${a.description}`)
    .join("\n");

  const planSummary =
    `**Plan**: ${state.architecture.description}\n\n` +
    `**Agents (${state.architecture.agents.length})**:\n${agentList}\n\n` +
    `**Estimated tokens**: ${state.architecture.totalEstimatedTokens}`;

  const messages = addMessage(state.messages, "assistant", planSummary);

  return { status: "executing", messages, userApproved: true };
}

// ---- Node: executeNode ---------------------------------------------------
// Runs each agent in executionOrder batches

export async function executeNode(
  state: OdinState
): Promise<Partial<OdinState>> {
  if (!state.architecture) {
    return { status: "error", error: "No architecture to execute" };
  }

  const agentResults: Record<string, AgentResult> = { ...state.agentResults };
  let messages = [...state.messages];
  let totalTokens = state.tokensUsed;

  for (const batch of state.architecture.executionOrder) {
    // Run each batch in parallel
    const batchResults = await Promise.allSettled(
      batch.map(async (agentId) => {
        const agentDef = state.architecture!.agents.find(
          (a) => a.id === agentId
        );
        if (!agentDef) return;

        messages = addMessage(
          messages,
          "agent",
          `⚙️ Running agent: **${agentDef.name}** (${agentDef.role})`,
          agentId
        );

        // Build context from dependencies
        const dependencyOutputs = agentDef.dependencies
          ?.map((depId) => {
            const r = agentResults[depId];
            return r ? `## Output from ${depId}:\n${r.output}` : "";
          })
          .filter(Boolean)
          .join("\n\n");

        const llm = createLLM(
          agentDef.provider,
          agentDef.model,
          agentDef.maxTokens
        );

        const agentMessages = [
          new SystemMessage(agentDef.systemPrompt),
          new HumanMessage(
            `Task: ${state.prompt}\n\n` +
            (dependencyOutputs
              ? `Context from prior agents:\n${dependencyOutputs}\n\n`
              : "") +
            "Complete your role and return your output."
          ),
        ];

        const response = await llm.invoke(agentMessages);
        const output =
          typeof response.content === "string"
            ? response.content
            : JSON.stringify(response.content);

        const result: AgentResult = {
          agentId,
          output,
          tokensUsed: agentDef.maxTokens ?? 2048,
          success: true,
        };

        agentResults[agentId] = result;
        totalTokens += result.tokensUsed;

        messages = addMessage(
          messages,
          "agent",
          `✅ **${agentDef.name}** finished.\n\n${output}`,
          agentId
        );
      })
    );

    // Handle failures
    batchResults.forEach((r, i) => {
      if (r.status === "rejected") {
        const agentId = batch[i];
        agentResults[agentId] = {
          agentId,
          output: "",
          tokensUsed: 0,
          success: false,
          error: String(r.reason),
        };
        messages = addMessage(
          messages,
          "system",
          `❌ Agent ${agentId} failed: ${r.reason}`
        );
      }
    });
  }

  return {
    agentResults,
    messages,
    tokensUsed: totalTokens,
    status: "reviewing",
  };
}

// ---- Node: reviewNode ----------------------------------------------------
// Aggregates all agent outputs into a final answer

export async function reviewNode(
  state: OdinState
): Promise<Partial<OdinState>> {
  const successfulOutputs = Object.values(state.agentResults)
    .filter((r) => r.success)
    .map((r) => r.output)
    .join("\n\n---\n\n");

  const finalMessage =
    successfulOutputs ||
    "⚠️ No successful agent outputs were produced. Please refine your prompt.";

  const messages = addMessage(
    state.messages,
    "assistant",
    `## ✨ Final Output\n\n${finalMessage}`
  );

  return { status: "done", messages };
}

// ---- Node: errorNode -----------------------------------------------------

export async function errorNode(
  state: OdinState
): Promise<Partial<OdinState>> {
  const messages = addMessage(
    state.messages,
    "system",
    `❌ Error: ${state.error ?? "Unknown error"}`
  );
  return { status: "done", messages };
}
