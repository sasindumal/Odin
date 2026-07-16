// ============================================================
// Orton Odin TUI — Root Application Component
// Ink + React terminal UI
// ============================================================

import React, { useState, useCallback } from "react";
import { Box, Text, useInput, useApp } from "ink";
import TextInput from "ink-text-input";
import { v4 as uuidv4 } from "uuid";
import { Header }     from "./components/Header.js";
import { ChatPane }   from "./components/ChatPane.js";
import { AgentPanel } from "./components/AgentPanel.js";
import { StatusBar }  from "./components/StatusBar.js";
import { runOdinGraph } from "../graph/odin-graph.js";
import type { OdinState, OdinMessage } from "../types/index.js";

const INITIAL_STATE: Pick<
  OdinState,
  | "sessionId"
  | "agentResults"
  | "messages"
  | "tokensUsed"
  | "status"
  | "mode"
  | "iteration"
  | "maxIterations"
  | "userApproved"
  | "architecture"
> = {
  sessionId:    uuidv4(),
  agentResults: {},
  messages:     [],
  tokensUsed:   0,
  status:       "idle",
  mode:         "build",
  iteration:    0,
  maxIterations: 10,
  userApproved: false,
  architecture: undefined,
};

export const App: React.FC = () => {
  const { exit } = useApp();

  const [input, setInput]               = useState("");
  const [uiState, setUiState]           = useState(INITIAL_STATE);
  const [isRunning, setIsRunning]       = useState(false);

  // Ctrl+C handler
  useInput((_, key) => {
    if (key.ctrl && key.name === "c") exit();
  });

  const handleSubmit = useCallback(
    async (value: string) => {
      if (!value.trim() || isRunning) return;
      setInput("");

      // Append user message immediately
      const userMsg: OdinMessage = {
        id:        uuidv4(),
        role:      "user",
        content:   value,
        timestamp: new Date(),
      };

      setUiState((prev) => ({
        ...prev,
        messages: [...prev.messages, userMsg],
        status:   "analyzing",
      }));

      setIsRunning(true);

      try {
        const finalState = await runOdinGraph({
          sessionId:    uiState.sessionId,
          prompt:       value,
          mode:         "build",
          status:       "analyzing",
          maxIterations: uiState.maxIterations,
        });

        setUiState((prev) => ({
          ...prev,
          ...finalState,
          // Keep the existing user message; graph messages come after
          messages: [...prev.messages, ...finalState.messages],
        }));
      } catch (err) {
        const errMsg: OdinMessage = {
          id:        uuidv4(),
          role:      "system",
          content:   `❌ Unexpected error: ${err}`,
          timestamp: new Date(),
        };
        setUiState((prev) => ({
          ...prev,
          status:   "error",
          messages: [...prev.messages, errMsg],
        }));
      } finally {
        setIsRunning(false);
      }
    },
    [isRunning, uiState]
  );

  return (
    <Box flexDirection="column" width="100%">
      <Header />

      {/* Main area: chat + agent panel side by side */}
      <Box flexDirection="row" flexGrow={1}>
        <ChatPane messages={uiState.messages} />
        <AgentPanel
          architecture={uiState.architecture}
          agentResults={uiState.agentResults}
          currentAgentId={uiState.currentAgentId}
          status={uiState.status}
        />
      </Box>

      {/* Input row */}
      <Box
        borderStyle="single"
        borderColor={isRunning ? "yellow" : "cyan"}
        paddingX={1}
        width="100%"
      >
        <Text bold color={isRunning ? "yellow" : "cyan"}>
          {isRunning ? "⏳ " : "› "}
        </Text>
        <TextInput
          value={input}
          onChange={setInput}
          onSubmit={handleSubmit}
          placeholder={isRunning ? "Running agents…" : "Enter a prompt (e.g. 'build a REST API for todos')"}
        />
      </Box>

      <StatusBar
        status={uiState.status}
        tokensUsed={uiState.tokensUsed}
        sessionId={uiState.sessionId}
      />
    </Box>
  );
};
