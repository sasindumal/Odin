// ============================================================
// Orton Odin TUI — Chat Pane
// Renders the conversation messages
// ============================================================

import React from "react";
import { Box, Text } from "ink";
import type { OdinMessage } from "../../types/index.js";

interface ChatPaneProps {
  messages: OdinMessage[];
  maxLines?: number;
}

const roleColor = (
  role: OdinMessage["role"]
): string => {
  switch (role) {
    case "user":      return "green";
    case "assistant": return "cyan";
    case "agent":     return "yellow";
    case "system":    return "gray";
    default:          return "white";
  }
};

const roleLabel = (role: OdinMessage["role"]): string => {
  switch (role) {
    case "user":      return "You";
    case "assistant": return "Odin";
    case "agent":     return "Agent";
    case "system":    return "System";
    default:          return role;
  }
};

export const ChatPane: React.FC<ChatPaneProps> = ({ messages, maxLines = 20 }) => {
  const visible = messages.slice(-maxLines);

  return (
    <Box
      flexDirection="column"
      borderStyle="single"
      borderColor="gray"
      paddingX={1}
      flexGrow={1}
    >
      <Text bold color="white"> 💬 Chat</Text>
      {visible.length === 0 && (
        <Text color="gray"> Type a prompt and press Enter to start.</Text>
      )}
      {visible.map((msg) => (
        <Box key={msg.id} flexDirection="row" marginTop={0}>
          <Text bold color={roleColor(msg.role) as any}>
            {roleLabel(msg.role)}:{" "}
          </Text>
          <Text wrap="wrap">{msg.content}</Text>
        </Box>
      ))}
    </Box>
  );
};
