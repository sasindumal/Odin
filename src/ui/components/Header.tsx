// ============================================================
// Orton Odin TUI — Header Component
// ============================================================

import React from "react";
import { Box, Text } from "ink";

interface HeaderProps {
  version?: string;
}

export const Header: React.FC<HeaderProps> = ({ version = "1.0.0" }) => (
  <Box
    borderStyle="round"
    borderColor="cyan"
    paddingX={2}
    marginBottom={1}
    width="100%"
  >
    <Text bold color="cyan">
      🧠 Orton Odin
    </Text>
    <Text color="gray"> v{version}  ·  Agentic Coding System  ·  LangGraph + OpenTUI</Text>
  </Box>
);
