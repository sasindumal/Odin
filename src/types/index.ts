// ============================================================
// Orton Odin — Core Type Definitions
// ============================================================

import { z } from "zod";

// ------ Provider Types ------
export type Provider =
  | "openai"
  | "anthropic"
  | "groq"
  | "ollama"
  | "openrouter"
  | "nvidia_nim";

export interface ProviderConfig {
  provider: Provider;
  apiKey?: string;
  baseUrl?: string;
  model: string;
  maxTokens?: number;
  temperature?: number;
}

// ------ Agent Types ------
export type AgentRole =
  | "master"
  | "planner"
  | "coder"
  | "reviewer"
  | "tester"
  | "refactor"
  | "docs"
  | "debugger"
  | "searcher"
  | "executor"
  | "custom";

export type AgentMode = "plan" | "build" | "review";

export interface AgentDefinition {
  id: string;
  name: string;
  role: AgentRole;
  systemPrompt: string;
  tools: string[];
  model?: string;
  provider?: Provider;
  maxTokens?: number;
  temperature?: number;
  dependencies?: string[];
  description: string;
}

export interface AgentResult {
  agentId: string;
  output: string;
  tokensUsed: number;
  success: boolean;
  error?: string;
  artifacts?: Record<string, string>;
}

// ------ Architecture Types ------
export interface AgentArchitecture {
  id: string;
  prompt: string;
  agents: AgentDefinition[];
  executionOrder: string[][];
  stateSchema: Record<string, unknown>;
  dataFlow: DataFlowEdge[];
  totalEstimatedTokens: number;
  description: string;
  createdAt: Date;
}

export interface DataFlowEdge {
  from: string;
  to: string;
  dataKey: string;
  description: string;
}

// ------ Session Types ------
export interface Session {
  id: string;
  name: string;
  createdAt: Date;
  updatedAt: Date;
  maxAgents: number;
  provider: Provider;
  model: string;
  history: SessionEntry[];
}

export interface SessionEntry {
  id: string;
  timestamp: Date;
  prompt: string;
  architecture?: AgentArchitecture;
  results?: AgentResult[];
  status: "pending" | "running" | "completed" | "failed";
  tokensUsed: number;
}

// ------ Tool Types ------
export interface ToolDefinition {
  name: string;
  description: string;
  parameters: z.ZodObject<Record<string, z.ZodTypeAny>>;
  execute: (params: Record<string, unknown>, context: ToolContext) => Promise<ToolResult>;
  category: ToolCategory;
  requiresApproval?: boolean;
}

export type ToolCategory =
  | "filesystem"
  | "shell"
  | "web"
  | "agent"
  | "state"
  | "custom";

export interface ToolResult {
  success: boolean;
  output: string;
  error?: string;
  metadata?: Record<string, unknown>;
}

export interface ToolContext {
  sessionId: string;
  agentId: string;
  workingDirectory: string;
  mode: AgentMode;
  approvalCallback?: (tool: string, args: unknown) => Promise<boolean>;
}

// ------ State Types ------
export interface OdinState {
  sessionId: string;
  prompt: string;
  architecture?: AgentArchitecture;
  currentAgentId?: string;
  agentResults: Record<string, AgentResult>;
  messages: OdinMessage[];
  mode: AgentMode;
  status: "idle" | "analyzing" | "planning" | "executing" | "reviewing" | "done" | "error";
  error?: string;
  tokensUsed: number;
  iteration: number;
  maxIterations: number;
  userApproved: boolean;
  pendingQuestion?: string;
  pendingAnswer?: string;
}

export interface OdinMessage {
  id: string;
  role: "user" | "assistant" | "system" | "agent";
  content: string;
  agentId?: string;
  timestamp: Date;
  tokensUsed?: number;
}

// ------ UI Types ------
export interface UIConfig {
  theme: "dark" | "light";
  showAgentPanel: boolean;
  showTokenCounter: boolean;
  compactMode: boolean;
}

export interface ArchitecturePanelData {
  architecture: AgentArchitecture;
  currentExecuting?: string;
  completedAgents: string[];
  failedAgents: string[];
}

// ------ Zod Schemas ------
export const AgentDefinitionSchema = z.object({
  id: z.string(),
  name: z.string(),
  role: z.enum(["master", "planner", "coder", "reviewer", "tester", "refactor", "docs", "debugger", "searcher", "executor", "custom"]),
  systemPrompt: z.string(),
  tools: z.array(z.string()),
  model: z.string().optional(),
  provider: z.enum(["openai", "anthropic", "groq", "ollama", "openrouter", "nvidia_nim"]).optional(),
  maxTokens: z.number().optional(),
  temperature: z.number().optional(),
  dependencies: z.array(z.string()).optional(),
  description: z.string(),
});

export const AgentArchitectureSchema = z.object({
  id: z.string(),
  prompt: z.string(),
  agents: z.array(AgentDefinitionSchema),
  executionOrder: z.array(z.array(z.string())),
  stateSchema: z.record(z.unknown()),
  dataFlow: z.array(z.object({
    from: z.string(),
    to: z.string(),
    dataKey: z.string(),
    description: z.string(),
  })),
  totalEstimatedTokens: z.number(),
  description: z.string(),
});
