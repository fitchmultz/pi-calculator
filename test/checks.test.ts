import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const checks = resolve(root, "scripts/checks.ts");

await test("checks runner works when invoked directly without npm_execpath", () => {
	const env = { ...process.env };
	delete env["npm_execpath"];

	const run = spawnSync(process.execPath, [checks, "typecheck:declarations"], {
		cwd: root,
		env,
		encoding: "utf8",
	});
	const output = `${run.stdout}${run.stderr}`;
	assert.equal(run.status, 0, output);
	assert.match(output, /gate typecheck:declarations: pass/);
	assert.match(output, /typecheck:declarations\tpass/);

	const missingGates = spawnSync(process.execPath, [checks], {
		cwd: root,
		env,
		encoding: "utf8",
	});
	assert.equal(missingGates.status, 2);
	assert.match(missingGates.stderr, /usage:/);
});
