# 🧠 Orton Odin

> **Agentic Coding System** — Token-efficient, quality-first, powered by LangGraph & OpenTUI

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![LangGraph](https://img.shields.io/badge/LangGraph-0.2.x-blue)](https://langchain-ai.github.io/langgraph/)
[![Node.js](https://img.shields.io/badge/Node.js-20+-green)](https://nodejs.org/)

Orton Odin is a next-generation agentic coding assistant that uses a **Master Agent** to dynamically generate optimal multi-agent architectures — minimizing token usage while maximizing code quality, even when using small SLMs.

## ✨ Features

- 🎯 **Master Agent** — Analyzes prompts and generates optimal agent architectures
- 🔄 **Dynamic Agent Generation** — Agents are created on-demand, not pre-defined
- 💰 **Token Optimization** — Architecture designed to minimize LLM token consumption
- 🤏 **Small SLM Support** — Excellent results even with small models via smart orchestration
- 🧩 **LangGraph Studio** — Visual agent graph diagrams, side panel view
- 💻 **Terminal UI** — Full TUI experience powered by OpenTUI + SolidJS
- 🗄️ **Session Memory** — Local SQLite session history with agent stack persistence
- 🔌 **Multi-Provider** — OpenAI, Anthropic, Groq, Ollama, OpenRouter, Nvidia NIM + more

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Configure environment
cp .env.example .env
# Edit .env with your API keys

# Run Orton Odin TUI
npm start

# Or development mode
npm run dev
```

## 📖 Documentation

See the [Docs](./Docs/) folder for full documentation.

## 🏗️ Architecture

See [Docs/ARCHITECTURE.md](./Docs/ARCHITECTURE.md) for detailed system design.

## 📄 License

MIT — see [LICENSE](./LICENSE)
