/**
 * Root type-check: `tsc --noEmit` with the root tsconfig.json, minus every
 * challenge that is its own project.
 *
 * Usage:
 *   bun scripts/typecheck.ts
 *
 * A challenge folder with its own tsconfig.json or jsconfig.json (the
 * GreatFrontEnd UI projects) is type-checked by that config instead, through
 * `bun run --workspaces typecheck`. Its files need settings the root doesn't
 * have (DOM lib, JSX, React types), so the root check leaves the whole folder
 * out. No folder list to keep up to date in tsconfig.json.
 */

import ts from "typescript";
import { useColor } from "./colors";

const ROOT = `${import.meta.dir}/..`;

/** `src/<platform>/<slug>/` folders that have their own TS/JS config. */
async function findProjects(): Promise<string[]> {
	const glob = new Bun.Glob("src/*/*/{tsconfig,jsconfig}.json");
	const projects: string[] = [];
	for await (const config of glob.scan({ cwd: ROOT, absolute: true })) {
		projects.push(config.slice(0, config.lastIndexOf("/") + 1));
	}
	return projects;
}

const host: ts.FormatDiagnosticsHost = {
	getCanonicalFileName: (fileName) => fileName,
	getCurrentDirectory: () => ROOT,
	getNewLine: () => ts.sys.newLine,
};

function report(diagnostics: readonly ts.Diagnostic[]): void {
	const format = useColor
		? ts.formatDiagnosticsWithColorAndContext
		: ts.formatDiagnostics;
	console.error(format(diagnostics, host));
}

const config = ts.getParsedCommandLineOfConfigFile(
	`${ROOT}/tsconfig.json`,
	{},
	{
		...ts.sys,
		onUnRecoverableConfigFileDiagnostic: (diagnostic) => {
			report([diagnostic]);
			process.exit(1);
		},
	},
);
if (!config) process.exit(1);

const projects = await findProjects();
const fileNames = config.fileNames.filter(
	(file) => !projects.some((project) => file.startsWith(project)),
);

const program = ts.createProgram({
	rootNames: fileNames,
	options: config.options,
	projectReferences: config.projectReferences,
});
const diagnostics = [...config.errors, ...ts.getPreEmitDiagnostics(program)];

if (diagnostics.length > 0) {
	report(diagnostics);
	process.exit(1);
}
