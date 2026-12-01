// Runs every browser test one after another and prints a short summary at the end.
//   node e2e/run-all.mjs            (from bellas-musica/)
// One-time setup on a new computer: npm install -g playwright axe-core, then npx playwright install chromium.
// On Windows the tests use Microsoft Edge (same engine as Chrome); elsewhere /opt/pw-browsers/chromium (or set PW_CHROMIUM).
import { spawnSync, execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const here = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1"));
const root = path.resolve(here, "..");
const globalRoot = execSync("npm root -g", { encoding: "utf8" }).trim();
const axe = process.env.AXE || path.join(globalRoot, "axe-core", "axe.min.js");
const env = { ...process.env, NODE_PATH: globalRoot, AXE: axe };

const num = (f) => Number((f.match(/^e2e(\d*)\.mjs$/) || [])[1] || 1);
const scripted = fs.readdirSync(here).filter((f) => /^e2e\d*\.mjs$/.test(f)).sort((a, b) => num(a) - num(b));
const runs = [
  ...scripted.map((f) => ({ name: f, args: [path.join("e2e", f)] })),
  { name: "xss.mjs", args: ["e2e/xss.mjs"] },
  { name: "a11y.mjs", args: ["e2e/a11y.mjs"], ok: (out) => /=== distinct problems ===\s*none/.test(out) },
  { name: "touch.mjs", args: ["e2e/touch.mjs"] },
  { name: "monkey.mjs", args: ["e2e/monkey.mjs"] },
  { name: "preflight", args: ["--disable-warning=ExperimentalWarning", "server/preflight.js"] }
];

const results = [];
for (const r of runs) {
  const t0 = Date.now();
  process.stdout.write(`\n===== ${r.name} =====\n`);
  const p = spawnSync(process.execPath, r.args, { cwd: root, env, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  const out = (p.stdout || "") + (p.stderr || "");
  process.stdout.write(out.split("\n").slice(-12).join("\n") + "\n");
  const passed = p.status === 0 && (!r.ok || r.ok(out));
  const checks = (out.match(/all (\d+) checks passed/) || [])[1];
  results.push({ name: r.name, passed, checks: checks ? Number(checks) : 0, secs: Math.round((Date.now() - t0) / 1000), out });
}

console.log("\n===== SUMMARY =====");
for (const r of results) console.log(`${r.passed ? "PASS" : "FAIL"}  ${r.name.padEnd(12)} ${r.checks ? r.checks + " checks" : ""}  (${r.secs}s)`);
const bad = results.filter((r) => !r.passed);
const total = results.reduce((s, r) => s + r.checks, 0);
console.log(bad.length ? `\n${bad.length} of ${results.length} FAILED: ${bad.map((r) => r.name).join(", ")}` : `\nALL ${results.length} PASSED (${total} scripted checks)`);
const log = process.env.RUN_ALL_LOG;
if (log) fs.writeFileSync(log, results.map((r) => `===== ${r.name} (${r.passed ? "PASS" : "FAIL"})\n${r.out}`).join("\n"));
process.exit(bad.length ? 1 : 0);
