import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const oxlint = resolve(import.meta.dirname, "../node_modules/oxlint/bin/oxlint");
const plugin = resolve(import.meta.dirname, "../scripts/directive-policy.ts");

await test("the directive policy rejects ESLint and Oxlint comments, even if self-targeted", () => {
	const cwd = mkdtempSync(join(tmpdir(), "pi-calculator-directives-"));
	try {
		writeFileSync(
			join(cwd, ".oxlintrc.json"),
			JSON.stringify({
				jsPlugins: [plugin],
				options: { respectEslintDisableDirectives: false },
				rules: { "repo-policy/no-disable-directives": "error" },
			}),
		);
		const lint = (source: string) => {
			writeFileSync(join(cwd, "probe.ts"), source);
			return spawnSync(process.execPath, [oxlint, "probe.ts"], { cwd, encoding: "utf8" });
		};
		const clean = lint('export const example = "// eslint-disable-next-line no-debugger";\n');
		assert.equal(clean.status, 0, clean.stderr);

		for (const comment of [
			"// eslint-disable-next-line no-debugger",
			"// oxlint-disable-next-line repo-policy/no-disable-directives",
			"/* oxlint-disable-line\nno-debugger */",
		]) {
			const rejected = lint(`${comment}\nexport const value = 1;\n`);
			const output = `${rejected.stdout}${rejected.stderr}`;
			assert.equal(rejected.status, 1, output);
			assert.match(
				output,
				/probe\.ts:1: lint disable\/enable directives require a recorded quality exception/,
			);
		}
	} finally {
		rmSync(cwd, { recursive: true, force: true });
	}
});
