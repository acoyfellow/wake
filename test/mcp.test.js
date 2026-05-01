import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";

const node = process.execPath;
const wake = join(process.cwd(), "bin/wake.js");
const mcp = join(process.cwd(), "src/mcp.js");

function run(args, env) {
  return spawnSync(node, [wake, ...args], { env: { ...process.env, ...env }, encoding: "utf8" });
}

function callMcp(messages, env) {
  const input = messages.map((m) => JSON.stringify(m)).join("\n") + "\n";
  const res = spawnSync(node, [mcp], { input, env: { ...process.env, ...env }, encoding: "utf8" });
  assert.equal(res.status, 0, res.stderr);
  return res.stdout.trim().split("\n").map((line) => JSON.parse(line));
}

test("MCP resume/note/handoff/status/list match CLI storage", () => {
  const home = mkdtempSync(join(tmpdir(), "wake-mcp-"));
  try {
    const env = { WAKE_HOME: home };
    const start = run(["start", "--objective", "mcp continuity"], env);
    assert.equal(start.status, 0, start.stderr);

    const out = callMcp([
      { jsonrpc: "2.0", id: 1, method: "initialize", params: {} },
      { jsonrpc: "2.0", id: 2, method: "tools/list", params: {} },
      { jsonrpc: "2.0", id: 3, method: "tools/call", params: { name: "wake_note", arguments: { kind: "decision", text: "mcp works" } } },
      { jsonrpc: "2.0", id: 4, method: "tools/call", params: { name: "wake_status", arguments: {} } },
      { jsonrpc: "2.0", id: 5, method: "tools/call", params: { name: "wake_handoff", arguments: { summary: "done", next: "ship" } } },
      { jsonrpc: "2.0", id: 6, method: "tools/call", params: { name: "wake_resume", arguments: {} } },
      { jsonrpc: "2.0", id: 7, method: "tools/call", params: { name: "wake_list", arguments: {} } },
      { jsonrpc: "2.0", id: 8, method: "tools/call", params: { name: "wake_instructions", arguments: {} } },
    ], env);

    assert.equal(out[0].result.serverInfo.name, "wake");
    assert.ok(out[1].result.tools.some((t) => t.name === "wake_resume"));
    assert.match(out[2].result.content[0].text, /mcp works/);
    assert.match(out[3].result.content[0].text, /mcp continuity/);
    assert.match(out[5].result.content[0].text, /# Wake handoff/);
    assert.match(out[5].result.content[0].text, /mcp works/);
    assert.match(out[6].result.content[0].text, /wake_/);
    assert.match(out[7].result.content[0].text, /Wake agent ritual/);
  } finally {
    rmSync(home, { recursive: true, force: true });
  }
});
