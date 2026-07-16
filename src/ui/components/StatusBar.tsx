// ============================================================
// Orton Odin TUI — Status Bar
// Shows current status, token count, and keybindings hint
// ============================================================

import React from "react";
import { Box, Text } from "ink";
import type { OdinState } from "../../types/index.js";

interface StatusBarProps {
  status: OdinState["status"];
  tokensUsed: number;
  sessionId: string;
}

const statusLabel: Record<OdinState["status"], string> = {
  idle:      "● Idle",
  analyzing: "◎ Analyzing",
  planning:  "◎ Planning",
  executing: "▶ Executing",
  reviewing: "◎ Reviewing",
  done:      "✔ Done",
  error:     "✘ Error",
};

const statusColor: Record<OdinState["status"], string> = {
  idle:      "gray",
  analyzing: "cyan",
  planning:  "cyan",
  executing: "yellow",
  reviewing: "blue",
  done:      "green",
  error:     "red",
};

export const StatusBar: React.FC<StatusBarProps> = ({
  status,
  tokensUsed,
  sessionId,
}) => (
  <Box
    borderStyle="single"
    borderColor="gray"
    paddingX={1}
    justifyContent="space-between"
    width="100%"
  >
    <Text color={statusColor[status] as any} bold>
      {statusLabel[status]}
    </Text>
    <Text color="gray">
      Tokens: <Text color="yellow">{tokensUsed.toLocaleString()}</Text>
      {"  "}
      Session: <Text color="gray">{sessionId.slice(0, 8)}</Text>
      {"  "}
      <Text color="gray">[Ctrl+C] exit  [↑↓] scroll</Text>
    </Text>
  </Box>
);
