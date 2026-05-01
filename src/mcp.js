#!/usr/bin/env node
import { createInterface } from "node:readline";
import { cmdFilesFromGit, cmdHandoff, cmdNote, cmdResume, cmdStatus, VERSION } from "./wake.js";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const tools = [
  {
    name: "wake_resume",
    description: "Get the handoff for the current or most recent Wake run. Call this first when resuming work after terminal/session loss.",
    inputSchema: { type: "object", properties: { id: { type: "string" } } }
  },
  {
    name: "wake_note",
    description: "Append a structured note to the active Wake run: decision, attempt, command, failure, file, artifact, path, next, or note.",
    inputSchema: { type: "object", properties: { id: { type: "string" }, kind: { type: "string" }, text: { type: "string" }, file: { type: "string" }, cmd: { type: "string" }, exit: { type: "number" }, ok: { type: "boolean" }, outputTail: { type: "string" } }, required: ["kind"] }
  },
  {
    name: "wake_handoff",
    description: "Close a Wake run and return the generated HANDOFF.md text plus path.",
    inputSchema: { type: "object", properties: { id: { type: "string" }, summary: { type: "string" }, next: { type: "string" } } }
  },
  {
    name: "wake_status",
    description: "Return structured status for the current, active, last, or specified Wake run.",
    inputSchema: { type: "object", properties: { id: { type: "string" } } }
  },
  {
    name: "wake_list",
    description: "List Wake run ids in the current Wake home.",
    inputSchema: { type: "object", properties: {} }
  },
  {
    name: "wake_instructions",
    description: "Return the recommended Wake agent ritual for using resume/note/files/handoff safely.",
    inputSchema: { type: "object", properties: {} }
  },
  {
    name: "wake_files_from_git",
    description: "Record changed files from git status into the active Wake run. Requires an active run unless id is provided.",
    inputSchema: { type: "object", properties: { id: { type: "string" }, cwd: { type: "string" } } }
  }
];

function send(id, result) { process.stdout.write(JSON.stringify({ jsonrpc: "2.0", id, result }) + "\n"); }
function error(id, code, message) { process.stdout.write(JSON.stringify({ jsonrpc: "2.0", id, error: { code, message } }) + "\n"); }
function content(obj, isError = false) { return { content: [{ type: "text", text: typeof obj === "string" ? obj : JSON.stringify(obj, null, 2) }], isError }; }

const INSTRUCTIONS = `Wake agent ritual

At session start:
1. Run \`wake resume\` (or call \`wake_resume\`).
2. Check reality with \`git status\` and relevant tests before trusting old context.

During work, record durable context only:
- decisions:  \`wake note --kind decision --text "..."\`
- failures:   \`wake note --kind failure --text "..."\`
- attempts:   \`wake note --kind attempt --text "..." [--ok true|false]\`
- commands:   \`wake note --kind command --cmd "..." --exit N\`
- files:      \`wake files --from-git\` or \`wake note --kind file --file path\`
- next step:  \`wake note --kind next --text "..."\`

Before stopping:
1. Record changed files with \`wake files --from-git\`.
2. Record the next step.
3. Run \`wake handoff --summary "..." --print\`.

Wake is a handoff journal, not automatic memory. It is only as good as what you record. Do not record secrets.
`;

function listRuns() {
  const home = process.env.WAKE_HOME || path.join(os.homedir(), ".wake");
  const dir = path.join(home, "runs");
  if (!fs.existsSync(dir)) return { runs: [] };
  return { runs: fs.readdirSync(dir, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort() };
}

async function handle(msg) {
  if (msg.method === "initialize") return send(msg.id, { protocolVersion: "2024-11-05", capabilities: { tools: {} }, serverInfo: { name: "wake", version: VERSION } });
  if (msg.method === "tools/list") return send(msg.id, { tools });
  if (msg.method === "tools/call") {
    const { name, arguments: args = {} } = msg.params ?? {};
    try {
      if (name === "wake_resume") {
        const r = cmdResume(args);
        return send(msg.id, content(r.text ?? r.message, !r.ok));
      }
      if (name === "wake_status") return send(msg.id, content(cmdStatus({ ...args, json: true })));
      if (name === "wake_note") return send(msg.id, content(cmdNote({ id: args.id, kind: args.kind, text: args.text, path: args.file, cmd: args.cmd, exit: args.exit, ok: args.ok, outputTail: args.outputTail })));
      if (name === "wake_handoff") return send(msg.id, content(cmdHandoff(args)));
      if (name === "wake_list") return send(msg.id, content(listRuns()));
      if (name === "wake_instructions") return send(msg.id, content(INSTRUCTIONS));
      if (name === "wake_files_from_git") return send(msg.id, content(cmdFilesFromGit({ id: args.id, cwd: args.cwd })));
      return error(msg.id, -32602, `unknown tool: ${name}`);
    } catch (e) {
      return send(msg.id, content(e.message, true));
    }
  }
  if (msg.id) return error(msg.id, -32601, `unknown method: ${msg.method}`);
}

const rl = createInterface({ input: process.stdin });
rl.on("line", async (line) => {
  if (!line.trim()) return;
  try { await handle(JSON.parse(line)); }
  catch (e) { error(null, -32700, e.message); }
});
