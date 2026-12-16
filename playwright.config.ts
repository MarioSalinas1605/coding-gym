/**
 * Browser tests (`bun run e2e`) for the GreatFrontEnd UI challenges.
 *
 * Every challenge folder with an `*.e2e.{js,ts}` file becomes a Playwright
 * project named after the folder, with its own dev server. Run one with
 * `bun run e2e --project=<slug>`: only that challenge's server starts.
 */

// node:fs instead of Bun.Glob, so tools that load this file with Node (VS
// Code's Playwright extension) can read it too
import { globSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { defineConfig, devices } from "@playwright/test";

const ROOT = import.meta.dirname;
const FIRST_PORT = 4100;

const challenges = [
	...new Set(
		globSync("src/greatfrontend/*/*.e2e.{js,ts}", { cwd: ROOT }).map((file) =>
			dirname(file),
		),
	),
].sort();

export default defineConfig({
	testMatch: "*.e2e.{js,ts}",
	fullyParallel: true,
	forbidOnly: Boolean(process.env.CI),
	reporter: "list",
	projects: challenges.map((dir, index) => {
		const port = FIRST_PORT + index;
		const url = `http://localhost:${port}`;
		return {
			name: basename(dir),
			testDir: join(ROOT, dir),
			use: {
				...devices["Desktop Chrome"],
				baseURL: url,
				trace: "retain-on-failure",
			},
			webServer: {
				command: "bun run dev",
				cwd: join(ROOT, dir),
				env: { PORT: String(port) },
				url,
				// Ports shift when a challenge is added, so a server that is already
				// running may belong to another one: fail instead of testing it
				reuseExistingServer: false,
			},
		};
	}),
});
