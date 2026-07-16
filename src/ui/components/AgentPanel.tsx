// ============================================================
// Orton Odin TUI — Agent Status Panel
// Shows the current architecture and per-agent execution status
// ============================================================

import React from "react";
import { Box, Text } from "ink";
import Spinner from "ink-spinner";
import type { AgentArchitecture, AgentResult } from "../../types/index.js";

interface AgentPanelProps {
  architecture?: AgentArchitecture;
  agentResults: Record<string, AgentResult>;
  currentAgentId?: string;
  status: string;
}

export const AgentPanel: React.FC<AgentPanelProps> = ({
  architecture,
  agentResults,
  currentAgentId,
  status,
}) => {
  if (!architecture) {
    return (
      <Box
        borderStyle="single"
        borderColor="gray"
        paddingX={1}
        width={38}
        flexDirection="column"
      >
        <Text bold color="white"> 🤖 Agents</Text>
        <Text color="gray"> Waiting for prompt…</Text>
      </Box>
    );
  }

  return (
    <Box
      borderStyle="single"
      borderColor="blue"
      paddingX={1}
      width={38}
      flexDirection="column"
    >
      <Text bold color="cyan"> 🤖 Agents ({architecture.agents.length})</Text>
      <Text color="gray" wrap="truncate"> {architecture.description}</Text>
      <Box marginTop={1} flexDirection="column">
        {architecture.agents.map((agent) => {
          const result = agentResults[agent.id];
          const isRunning = currentAgentId === agent.id;
          const isDone = result?.success === true;
          const isFailed = result?.success === false;

          let icon = "○";
          let color: string = "gray";
          if (isRunning) { icon = "◉"; color = "yellow"; }
          else if (isDone)   { icon = "✔"; color = "green"; }
          else if (isFailed) { icon = "✘"; color = "red"; }

          return (
            <Box key={agent.id} flexDirection="row">
              {isRunning ? (
                <Text color="yellow">
                  <Spinner type="dots" /> {agent.name}
                </Text>
              ) : (
                <Text color={color as any}>
                  {icon} {agent.name}{" "}
                  <Text color="gray">({agent.role})</Text>
                </Text>
              )}
            </Box>
          );
        })}
      </Box>
    </Box>
  );
};
