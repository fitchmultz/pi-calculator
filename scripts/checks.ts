#!/usr/bin/env node
// Run the acceptance gates independently so one failure does not hide the rest, then
// aggregate: the exit status is nonzero when any gate failed. Writing/fixing commands are
// conveniences; acceptance uses these check gates.
import { spawnSync } from "node:child_process";
import { join } from "node:path";

const root = join(import.meta.dirname, "..");
const npmExecPath = process.env["npm_execpath"];
const gates = process.argv.slice(2);
if (gates.length === 0) {
	console.error("usage: node scripts/checks.ts <gate> [<gate> ...]");
	process.exit(2);
}

const results: [gate: string, status: number][] = [];
for (const gate of gates) {
	const started = Date.now();
	const run =
		npmExecPath !== undefined && npmExecPath !== ""
			? spawnSync(process.execPath, [npmExecPath, "run", gate], {
					cwd: root,
					stdio: "inherit",
				})
			: spawnSync("npm", ["run", gate], { cwd: root, stdio: "inherit" });
	if (run.error !== undefined) {
		console.error(`gate ${gate}: could not run (${run.error.message})`);
		results.push([gate, 1]);
		continue;
	}
	results.push([gate, run.status ?? 1]);
	console.log(
		`gate ${gate}: ${run.status === 0 ? "pass" : `fail (exit ${String(run.status ?? 1)})`} in ${((Date.now() - started) / 1000).toFixed(1)}s`,
	);
}

console.log("\nacceptance gates");
for (const [gate, status] of results) {
	console.log(`${gate}\t${status === 0 ? "pass" : `fail(${String(status)})`}`);
}
process.exit(results.some(([, status]) => status !== 0) ? 1 : 0);
