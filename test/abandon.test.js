import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";

const node = process.execPath;
const wake = join(process.cwd(), "bin/wake.js");

function run(args, env) {
  return spawnSync(node, [wake, ...args], { env: { ...process.env, ...env }, encoding: "utf8" });
}

test("abandon clears active pointer without writing handoff", () => {
  const home = mkdtempSync(join(tmpdir(), "wake-abandon-"));
  try {
    const env = { WAKE_HOME: home };
    const first = run(["start", "--objective", "abandon me"], env);
    assert.equal(first.status, 0, first.stderr);
    const id = first.stdout.trim();
    const abandon = run(["abandon", "--reason", "test"], env);
    assert.equal(abandon.status, 0, abandon.stderr);
    assert.equal(existsSync(join(home, "active")), false);
    assert.equal(existsSync(join(home, "runs", id, "HANDOFF.md")), false);
    const runJson = JSON.parse(readFileSync(join(home, "runs", id, "run.json"), "utf8"));
    assert.equal(runJson.status, "abandoned");
    const second = run(["start", "--objective", "new run"], env);
    assert.equal(second.status, 0, second.stderr);
  } finally {
    rmSync(home, { recursive: true, force: true });
  }
});
