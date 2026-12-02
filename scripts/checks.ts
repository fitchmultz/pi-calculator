#!/usr/bin/env node
// Run the acceptance gates independently so one failure does not hide the rest, then
// aggregate: the exit status is nonzero when any gate failed. Writing/fixing commands are
// conveniences; acceptance uses these check gates.
import { spawnSync } from "node:child_process";
import { join } from "node:path";

const root = join(import.meta.dirname, "..");
const npm = process.env["npm_execpath"];
const gates = process.argv.slice(2);
if (npm === undefined || gates.length === 0) {
	console.error("Run npm run verify or npm run check:quality.");
	process.exit(2);
}

const results: [gate: string, status: number][] = [];
for (const gate of gates) {
	const started = Date.now();
	// Run npm's lifecycle CLI directly so Windows does not need a shell for npm.cmd.
	const run = spawnSync(process.execPath, [npm, "run", gate], { cwd: root, stdio: "inherit" });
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
