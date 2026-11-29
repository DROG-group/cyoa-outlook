import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { GameState, StoryGraph } from "../src/engine/types.js";
import { resolveChoice, resolveInitial } from "../src/engine/resolver.js";
import { createInitialState } from "../src/engine/state.js";

// Drives the real story graph through adaptivecards-templating, which is where
// the adaptive-expressions overrides (uuid, fast-xml-parser) run in production.
const graph = JSON.parse(
  readFileSync(new URL("../src/data/story-graph.json", import.meta.url), "utf-8"),
) as StoryGraph;
const ctx = { sessionId: "00000000-0000-4000-8000-000000000000", apiBaseUrl: "https://cyoa.test" };

function expectCard(card: Record<string, unknown>) {
  expect(card.type).toBe("AdaptiveCard");
  expect(Array.isArray(card.body)).toBe(true);
  // Every template binding was expanded.
  expect(JSON.stringify(card)).not.toMatch(/\$\{/);
}

describe("story engine", () => {
  it("renders the entry card", () => {
    const result = resolveInitial(graph, createInitialState(), ctx);
    expectCard(result.card);
    expect(graph.nodes[result.newNodeId]).toBeDefined();
  });

  it("plays 40 turns along the first option without errors", () => {
    let state: GameState = createInitialState();
    let { newNodeId: nodeId } = resolveInitial(graph, state, ctx);
    for (let turn = 0; turn < 40; turn++) {
      const node = graph.nodes[nodeId];
      const choice = node.type === "choice" ? node.options[0].value : "__continue";
      const result = resolveChoice(graph, nodeId, choice, state, ctx);
      expectCard(result.card);
      expect(JSON.stringify(result.card)).toContain(ctx.apiBaseUrl);
      state = result.newState;
      nodeId = result.newNodeId;
    }
  });
});
