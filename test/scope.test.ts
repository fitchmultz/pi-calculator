import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { cpSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const check = join(root, "scripts/lint-scope.ts");

await test("the scope gate rejects source omitted by lint or either compiler project", () => {
	const cwd = mkdtempSync(join(tmpdir(), "pi-calculator-scope-"));
	try {
		execFileSync("git", ["init", "-q"], { cwd });
		cpSync(join(root, ".gitignore"), join(cwd, ".gitignore"));
		symlinkSync(join(root, "node_modules"), join(cwd, "node_modules"), "junction");
		cpSync(join(root, "tsconfig.json"), join(cwd, "tsconfig.json"));
		cpSync(join(root, "tsconfig.declarations.json"), join(cwd, "tsconfig.declarations.json"));
		writeFileSync(join(cwd, "expr-eval-fork.d.ts"), "export {};\n");
		writeFileSync(join(cwd, "kept.ts"), "export const kept = 1;\n");
		const run = () => spawnSync(process.execPath, [check], { cwd, encoding: "utf8" });
		const clean = run();
		assert.equal(clean.status, 0, clean.stderr);

		writeFileSync(join(cwd, ".oxlintrc.json"), '{"ignorePatterns": ["kept.ts"]}\n');
		writeFileSync(join(cwd, "uncompiled.mjs"), "export const uncompiled = 1;\n");
		writeFileSync(join(cwd, "extra.d.ts"), "export {};\n");
		const rejected = run();
		assert.equal(rejected.status, 1, rejected.stderr);
		assert.match(rejected.stderr, /kept\.ts: missing from Oxlint's file selection/);
		assert.match(rejected.stderr, /uncompiled\.mjs: missing from tsconfig\.json/);
		assert.match(rejected.stderr, /extra\.d\.ts: missing from tsconfig\.declarations\.json/);
	} finally {
		rmSync(cwd, { recursive: true, force: true });
	}
});
