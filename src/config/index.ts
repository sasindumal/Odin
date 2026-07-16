// ============================================================
// Orton Odin — Configuration Management
// ============================================================

import { config } from "dotenv";
import { join } from "path";
import { homedir } from "os";
import type { Provider, ProviderConfig } from "../types/index.js";

config();

export interface OdinConfig {
  providers: Record<Provider, ProviderConfig>;
  defaultProvider: Provider;
  defaultModel: string;
  masterAgentModel: string;
  session: {
    dbPath: string;
    maxAgentsDefault: number;
    maxTokensPerAgent: number;
  };
  features: {
    enableLangGraphStudio: boolean;
    studioPort: number;
    debug: boolean;
  };
  workingDirectory: string;
}

function resolvePath(p: string): string {
  if (p.startsWith("~")) {
    return join(homedir(), p.slice(1));
  }
  return p;
}

export function loadConfig(): OdinConfig {
  return {
    providers: {
      openai: {
        provider: "openai",
        apiKey: process.env.OPENAI_API_KEY,
        baseUrl: process.env.OPENAI_BASE_URL ?? "https://api.openai.com/v1",
        model: process.env.DEFAULT_MODEL ?? "gpt-4o-mini",
        maxTokens: 4096,
        temperature: 0.1,
      },
      anthropic: {
        provider: "anthropic",
        apiKey: process.env.ANTHROPIC_API_KEY,
        model: "claude-3-5-haiku-20241022",
        maxTokens: 4096,
        temperature: 0.1,
      },
      groq: {
        provider: "groq",
        apiKey: process.env.GROQ_API_KEY,
        baseUrl: process.env.GROQ_BASE_URL ?? "https://api.groq.com/openai/v1",
        model: "llama-3.1-8b-instant",
        maxTokens: 4096,
        temperature: 0.1,
      },
      ollama: {
        provider: "ollama",
        baseUrl: process.env.OLLAMA_BASE_URL ?? "http://localhost:11434",
        model: process.env.OLLAMA_DEFAULT_MODEL ?? "llama3.2:3b",
        maxTokens: 4096,
        temperature: 0.1,
      },
      openrouter: {
        provider: "openrouter",
        apiKey: process.env.OPENROUTER_API_KEY,
        baseUrl: process.env.OPENROUTER_BASE_URL ?? "https://openrouter.ai/api/v1",
        model: "meta-llama/llama-3.1-8b-instruct:free",
        maxTokens: 4096,
        temperature: 0.1,
      },
      nvidia_nim: {
        provider: "nvidia_nim",
        apiKey: process.env.NVIDIA_API_KEY,
        baseUrl: process.env.NVIDIA_BASE_URL ?? "https://integrate.api.nvidia.com/v1",
        model: "meta/llama-3.1-8b-instruct",
        maxTokens: 4096,
        temperature: 0.1,
      },
    },
    defaultProvider: (process.env.DEFAULT_PROVIDER as Provider) ?? "openai",
    defaultModel: process.env.DEFAULT_MODEL ?? "gpt-4o-mini",
    masterAgentModel: process.env.MASTER_AGENT_MODEL ?? "gpt-4o-mini",
    session: {
      dbPath: resolvePath(process.env.SESSION_DB_PATH ?? "~/.odin/sessions.db"),
      maxAgentsDefault: parseInt(process.env.MAX_AGENTS_DEFAULT ?? "8", 10),
      maxTokensPerAgent: parseInt(process.env.MAX_TOKENS_PER_AGENT ?? "4096", 10),
    },
    features: {
      enableLangGraphStudio: process.env.ENABLE_LANGGRAPH_STUDIO === "true",
      studioPort: parseInt(process.env.STUDIO_PORT ?? "8123", 10),
      debug: process.env.DEBUG === "true",
    },
    workingDirectory: process.cwd(),
  };
}

export const odinConfig = loadConfig();
