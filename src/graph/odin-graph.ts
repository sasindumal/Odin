// ============================================================
// Orton Odin — LangGraph StateGraph
// Wires all nodes into the master orchestration pipeline
// ============================================================

import {
  StateGraph,
  END,
  START,
  Annotation,
} from "@langchain/langgraph";
import type { OdinState } from "../types/index.js";
import {
  analyzeNode,
  planNode,
  executeNode,
  reviewNode,
  errorNode,
} from "./nodes.js";

// ---- State Annotation (LangGraph v0.2 style) -----------------------------

const OdinStateAnnotation = Annotation.Root({
  sessionId:      Annotation<string>({ reducer: (_, b) => b }),
  prompt:         Annotation<string>({ reducer: (_, b) => b }),
  architecture:   Annotation<OdinState["architecture"]>({ reducer: (_, b) => b }),
  currentAgentId: Annotation<string | undefined>({ reducer: (_, b) => b }),
  agentResults:   Annotation<OdinState["agentResults"]>({
    reducer: (a, b) => ({ ...a, ...b }),
    default: () => ({}),
  }),
  messages: Annotation<OdinState["messages"]>({
    reducer: (a, b) => [...a, ...b],
    default: () => [],
  }),
  mode:           Annotation<OdinState["mode"]>({ reducer: (_, b) => b }),
  status:         Annotation<OdinState["status"]>({ reducer: (_, b) => b }),
  error:          Annotation<string | undefined>({ reducer: (_, b) => b }),
  tokensUsed:     Annotation<number>({ reducer: (a, b) => a + b, default: () => 0 }),
  iteration:      Annotation<number>({ reducer: (_, b) => b, default: () => 0 }),
  maxIterations:  Annotation<number>({ reducer: (_, b) => b, default: () => 5 }),
  userApproved:   Annotation<boolean>({ reducer: (_, b) => b, default: () => false }),
  pendingQuestion: Annotation<string | undefined>({ reducer: (_, b) => b }),
  pendingAnswer:   Annotation<string | undefined>({ reducer: (_, b) => b }),
});

// ---- Routing Logic -------------------------------------------------------

function routeAfterAnalyze(state: OdinState): string {
  if (state.status === "error") return "errorNode";
  return "planNode";
}

function routeAfterPlan(state: OdinState): string {
  if (state.status === "error") return "errorNode";
  return "executeNode";
}

function routeAfterExecute(state: OdinState): string {
  if (state.status === "error") return "errorNode";
  return "reviewNode";
}

function routeAfterReview(state: OdinState): string {
  return END;
}

// ---- Build Graph ---------------------------------------------------------

export function buildOdinGraph() {
  const graph = new StateGraph(OdinStateAnnotation)
    .addNode("analyzeNode", analyzeNode)
    .addNode("planNode",    planNode)
    .addNode("executeNode", executeNode)
    .addNode("reviewNode",  reviewNode)
    .addNode("errorNode",   errorNode)
    // Edges
    .addEdge(START, "analyzeNode")
    .addConditionalEdges("analyzeNode", routeAfterAnalyze, {
      planNode:  "planNode",
      errorNode: "errorNode",
    })
    .addConditionalEdges("planNode", routeAfterPlan, {
      executeNode: "executeNode",
      errorNode:   "errorNode",
    })
    .addConditionalEdges("executeNode", routeAfterExecute, {
      reviewNode: "reviewNode",
      errorNode:  "errorNode",
    })
    .addConditionalEdges("reviewNode", routeAfterReview, {
      [END]: END,
    })
    .addEdge("errorNode", END);

  return graph.compile();
}

// ---- Runner Helper -------------------------------------------------------

export async function runOdinGraph(
  initialState: Omit<OdinState, "agentResults" | "messages" | "tokensUsed" | "iteration" | "userApproved">
): Promise<OdinState> {
  const app = buildOdinGraph();

  const finalState = await app.invoke({
    ...initialState,
    agentResults: {},
    messages: [],
    tokensUsed: 0,
    iteration: 0,
    userApproved: false,
  });

  return finalState as OdinState;
}
