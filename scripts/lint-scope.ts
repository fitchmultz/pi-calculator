import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { resolve } from "node:path";

const modules = resolve(import.meta.dirname, "../node_modules");
const tsc = resolve(modules, "typescript/bin/tsc");
const oxlint = resolve(modules, "oxlint/bin/oxlint");

const maintained = new Set(
	execFileSync("git", ["ls-files", "-z", "--cached", "--others", "--exclude-standard"], {
		encoding: "utf8",
	})
		.split("\0")
		.filter((file) => /\.(?:[cm]?[jt]s|[jt]sx)$/.test(file) && existsSync(file)),
);

function selectedFiles(cli: string, args: string[]): Set<string> {
	return new Set(
		execFileSync(process.execPath, [cli, ...args], { encoding: "utf8" })
			.trim()
			.split(/\r?\n/)
			.map((file) => resolve(file)),
	);
}

const linted = selectedFiles(oxlint, ["--debug=files", "."]);
const compiled = selectedFiles(tsc, ["-p", "tsconfig.json", "--listFilesOnly"]);
const declarations = selectedFiles(tsc, ["-p", "tsconfig.declarations.json", "--listFilesOnly"]);

for (const file of maintained) {
	const path = resolve(file);
	if (!linted.has(path)) {
		console.error(`${file}: missing from Oxlint's file selection`);
		process.exitCode = 1;
	}
	if (!compiled.has(path)) {
		console.error(`${file}: missing from tsconfig.json`);
		process.exitCode = 1;
	}
	if (/\.(?:d|test-d)\.[cm]?ts$/.test(file) && !declarations.has(path)) {
		console.error(`${file}: missing from tsconfig.declarations.json`);
		process.exitCode = 1;
	}
}

if (process.exitCode === undefined) {
	console.log(
		`Verified lint and compiler coverage for ${maintained.size} maintained source files.`,
	);
}
