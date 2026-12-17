import assert from "node:assert/strict";
import { it } from "node:test";

import { createChatResponse } from "./creative-console-api.ts";

it("requires enabled hosted search tools without affecting ordinary chats", async (t) => {
  let payload: Record<string, unknown> = {};
  t.mock.method(globalThis, "fetch", async (_url: unknown, init: RequestInit) => {
    payload = JSON.parse(String(init.body)) as Record<string, unknown>;
    const response = {
      type: "response.completed",
      response: { output: [{ type: "message", content: [{ type: "output_text", text: "ok" }] }] },
    };
    return new Response(`data: ${JSON.stringify(response)}\n\n`, {
      headers: { "Content-Type": "text/event-stream" },
    });
  });

  for (const [webSearch, xSearch] of [[false, false], [true, false], [false, true], [true, true]]) {
    const result = await createChatResponse({
      apiKey: "test-key",
      model: "grok-4.5",
      messages: [{ role: "user", content: "test" }],
      reasoningEffort: "auto",
      webSearch,
      xSearch,
    });
    assert.equal(result.text, "ok");
    const tools = [];
    if (webSearch) tools.push({ type: "web_search" });
    if (xSearch) tools.push({ type: "x_search" });
    assert.deepEqual(payload.tools, tools.length ? tools : undefined);
    assert.equal(payload.tool_choice, tools.length ? "required" : undefined);
  }
});
