// ============================================================
// Orton Odin — Entry Point
// Initialises DB, then launches the Ink TUI
// ============================================================

import { render } from "ink";
import React from "react";
import { App } from "./ui/App.js";
import { initDb } from "./db/init.js";

async function main() {
  // Initialise SQLite session store
  try {
    initDb();
  } catch (err) {
    console.error("[Odin] DB init warning:", err);
  }

  // Launch terminal UI
  const { waitUntilExit } = render(React.createElement(App));
  await waitUntilExit();
}

main().catch((err) => {
  console.error("[Odin] Fatal error:", err);
  process.exit(1);
});
