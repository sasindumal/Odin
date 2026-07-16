// ============================================================
// Orton Odin — LLM Provider Factory
// ============================================================

import { ChatOpenAI } from "@langchain/openai";
import { ChatAnthropic } from "@langchain/anthropic";
import { ChatGroq } from "@langchain/groq";
import { ChatOllama } from "@langchain/community/chat_models/ollama";
import type { BaseChatModel } from "@langchain/core/language_models/chat_models";
import type { Provider, ProviderConfig } from "../types/index.js";
import { odinConfig } from "../config/index.js";

export function createLLM(
  provider?: Provider,
  modelOverride?: string,
  maxTokensOverride?: number
): BaseChatModel {
  const p = provider ?? odinConfig.defaultProvider;
  const cfg: ProviderConfig = odinConfig.providers[p];
  const model = modelOverride ?? cfg.model;
  const maxTokens = maxTokensOverride ?? cfg.maxTokens ?? 4096;

  switch (p) {
    case "openai":
      return new ChatOpenAI({
        openAIApiKey: cfg.apiKey,
        modelName: model,
        maxTokens,
        temperature: cfg.temperature ?? 0.1,
        configuration: { baseURL: cfg.baseUrl },
      });

    case "anthropic":
      return new ChatAnthropic({
        anthropicApiKey: cfg.apiKey,
        model,
        maxTokens,
        temperature: cfg.temperature ?? 0.1,
      });

    case "groq":
      return new ChatGroq({
        apiKey: cfg.apiKey,
        model,
        maxTokens,
        temperature: cfg.temperature ?? 0.1,
      });

    case "ollama":
      return new ChatOllama({
        baseUrl: cfg.baseUrl,
        model,
        numPredict: maxTokens,
        temperature: cfg.temperature ?? 0.1,
      });

    case "openrouter":
      return new ChatOpenAI({
        openAIApiKey: cfg.apiKey,
        modelName: model,
        maxTokens,
        temperature: cfg.temperature ?? 0.1,
        configuration: {
          baseURL: cfg.baseUrl,
          defaultHeaders: {
            "HTTP-Referer": "https://github.com/sasindumal/Odin",
            "X-Title": "Orton Odin",
          },
        },
      });

    case "nvidia_nim":
      return new ChatOpenAI({
        openAIApiKey: cfg.apiKey,
        modelName: model,
        maxTokens,
        temperature: cfg.temperature ?? 0.1,
        configuration: { baseURL: cfg.baseUrl },
      });

    default:
      throw new Error(`Unknown provider: ${p}`);
  }
}

export function createMasterAgentLLM(): BaseChatModel {
  return createLLM(
    odinConfig.defaultProvider,
    odinConfig.masterAgentModel,
    8192
  );
}
