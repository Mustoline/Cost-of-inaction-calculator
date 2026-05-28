import { spawnSync } from "node:child_process";
import { cpSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const OWNER = "Mustoline";
const REPO = "Cost-of-inaction-calculator";
const BASE_PATH = `/${REPO}/`;
const REMOTE_URL = `https://github.com/${OWNER}/${REPO}.git`;
const repoRoot = fileURLToPath(new URL("../", import.meta.url));
const npmCommand = process.platform === "win32" ? "npm.cmd" : "npm";

function run(command, args, options = {}) {
  const result = spawnSync(command, args, {
    cwd: options.cwd ?? repoRoot,
    env: options.env ?? process.env,
    encoding: "utf8",
    stdio: options.capture ? "pipe" : "inherit",
  });

  if (result.status !== 0 && !options.allowFailure) {
    throw new Error(`Command failed: ${command} ${args.join(" ")}`);
  }

  return result;
}

function clearDirectory(directory) {
  for (const entry of readdirSync(directory)) {
    if (entry === ".git") {
      continue;
    }

    rmSync(path.join(directory, entry), { force: true, recursive: true });
  }
}

function copyDirectoryContents(from, to) {
  for (const entry of readdirSync(from)) {
    cpSync(path.join(from, entry), path.join(to, entry), {
      force: true,
      recursive: true,
    });
  }
}

const shortSha = run("git", ["rev-parse", "--short", "HEAD"], {
  capture: true,
}).stdout.trim();

run(npmCommand, ["run", "build"], {
  env: {
    ...process.env,
    PAGES_BASE: BASE_PATH,
  },
});

const tempRoot = mkdtempSync(path.join(os.tmpdir(), "coi-pages-"));
const checkoutDir = path.join(tempRoot, "site");

try {
  run("git", ["clone", REMOTE_URL, checkoutDir]);

  const hasRemoteBranch =
    run("git", ["show-ref", "--verify", "--quiet", "refs/remotes/origin/gh-pages"], {
      allowFailure: true,
      capture: true,
      cwd: checkoutDir,
    }).status === 0;

  if (hasRemoteBranch) {
    run("git", ["switch", "--track", "origin/gh-pages"], { cwd: checkoutDir });
  } else {
    run("git", ["switch", "--orphan", "gh-pages"], { cwd: checkoutDir });
  }

  clearDirectory(checkoutDir);
  copyDirectoryContents(path.join(repoRoot, "dist"), checkoutDir);
  writeFileSync(path.join(checkoutDir, ".nojekyll"), "");

  run("git", ["add", "-A"], { cwd: checkoutDir });

  const hasChanges =
    run("git", ["diff", "--cached", "--quiet"], {
      allowFailure: true,
      capture: true,
      cwd: checkoutDir,
    }).status !== 0;

  if (!hasChanges) {
    console.log("No GitHub Pages changes to publish.");
    process.exit(0);
  }

  run("git", ["commit", "-m", `Deploy site for ${shortSha}`], {
    cwd: checkoutDir,
  });
  run("git", ["push", "origin", "gh-pages"], {
    cwd: checkoutDir,
  });

  console.log(`Published ${shortSha} to gh-pages.`);
} finally {
  rmSync(tempRoot, { force: true, recursive: true });
}
