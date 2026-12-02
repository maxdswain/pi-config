import { lstatSync, watch, writeFileSync, type FSWatcher } from "node:fs";
import { join } from "node:path";
import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";

// Only touch real directories. In particular, .pi can be a symlink to shared config.
function isDirectory(path: string) {
	return lstatSync(path, { throwIfNoEntry: false })?.isDirectory() === true;
}

function ignoreContents(dir: string) {
	if (!isDirectory(dir)) return;
	try {
		writeFileSync(join(dir, ".gitignore"), "*\n", { flag: "wx" });
	} catch (error) {
		// Keep existing rules, including when another Pi session won the race.
		if ((error as NodeJS.ErrnoException).code !== "EEXIST") throw error;
	}
}

export default function (pi: ExtensionAPI) {
	let stop: (() => void) | undefined;

	pi.on("session_start", (_event, ctx) => {
		const piDir = join(ctx.cwd, ".pi");
		const memory = join(ctx.cwd, ".memory");
		let projectWatcher: FSWatcher | undefined;
		let piWatcher: FSWatcher | undefined;
		const warn = (error: unknown) => ctx.ui.notify(`Pi state ignores: ${error}`, "warning");
		function attempt(action: () => void) {
			try { action(); } catch (error) { warn(error); }
		}
		function checkTasks() {
			if (isDirectory(piDir)) ignoreContents(join(piDir, "tasks"));
		}
		function watchPi() {
			piWatcher?.close();
			if (!isDirectory(piDir)) return;
			piWatcher = watch(piDir, { persistent: false }, (_type, name) => {
				if (name === null || name === "tasks") attempt(checkTasks);
			}).on("error", warn);
			checkTasks();
		}

		// Watch parents, not the whole tree. Register before checking for existing
		// directories so a first task or /om on during startup isn't missed.
		attempt(() => {
			projectWatcher = watch(ctx.cwd, { persistent: false }, (_type, name) => {
				if (name === null || name === ".pi") attempt(watchPi);
				if (name === null || name === ".memory") attempt(() => ignoreContents(memory));
			}).on("error", warn);
		});
		attempt(watchPi);
		attempt(() => ignoreContents(memory));
		stop = () => {
			projectWatcher?.close();
			piWatcher?.close();
			// Catch writes just before shutdown, before watch callbacks have run.
			attempt(checkTasks);
			attempt(() => ignoreContents(memory));
		};
	});

	pi.on("session_shutdown", () => { stop?.(); stop = undefined; });
}
