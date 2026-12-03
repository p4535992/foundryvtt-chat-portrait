/**
 * Compare reviewed upstream file hashes.
 * @module
 */

/** @import { Baseline } from "./types.js" */

import fs from "node:fs";
import path from "node:path";
import { parseArgs } from "node:util";
import { PROJECT_ROOT, isMain } from "./config.js";

const UPSTREAM_REPOSITORY = "p4535992/foundryvtt-module-template";
const ALLOWED_FILES = new Set([
  ".editorconfig",
  ".gitattributes",
  ".github/FUNDING.yml",
  ".github/RELEASE_TEMPLATE.md",
  ".github/workflows/check.yml",
  ".github/workflows/release.yml",
  ".gitignore",
  ".nvmrc",
  ".prettierignore",
  ".prettierrc.json",
  "AGENTS.md",
  "CHANGELOG.md",
  "LICENSE",
  "README.md",
  "build/README.md",
  "build/build.js",
  "build/check-dist.js",
  "build/check-source.js",
  "build/clean.js",
  "build/config.js",
  "build/foundry.js",
  "build/identity.js",
  "build/link.js",
  "build/packs.js",
  "build/publish-release.js",
  "build/release.js",
  "build/rename.js",
  "build/types.js",
  "build/upstream.js",
  "build/verify-package.js",
  "build/zip.js",
  "eslint.config.js",
  "foundryconfig.example.json",
  "jsconfig.json",
  "jsconfig.validation.json",
  "package-lock.json",
  "package.json",
  "src/assets/module-icon.svg",
  "src/lang/en.json",
  "src/module.js",
  "src/module.json",
  "src/scripts/api.js",
  "src/scripts/applications/module-settings.js",
  "src/scripts/constants.js",
  "src/scripts/handlebars-helpers.js",
  "src/scripts/hooks/index.js",
  "src/scripts/hooks/init.js",
  "src/scripts/hooks/ready.js",
  "src/scripts/hooks/setup.js",
  "src/scripts/lib/libwrapper-shim.js",
  "src/scripts/logger.js",
  "src/scripts/module-registry.js",
  "src/scripts/settings.js",
  "src/scripts/socket/handlers.js",
  "src/scripts/socket/module-socket.js",
  "src/scripts/socket/socketlib-proxy.js",
  "src/scripts/types.js",
  "src/scripts/wrappers.js",
  "src/styles/module.scss",
  "src/templates/module-settings.hbs",
  "tests/build-tools.test.js",
  "tests/identity.test.js",
  "tests/module-registry.test.js",
  "tests/publish-release.test.js",
  "tests/release.test.js",
  "tests/runtime.test.js",
  "tests/socket.test.js",
  "tests/socketlib-proxy.test.js",
  "tests/types/consumer.js",
  "typedoc.json",
  "vite.config.js",
]);

/**
 * Validate the tracked comparison paths and their Git object IDs.
 * @param {string} [filename]
 * @returns {Baseline}
 */
export function readUpstreamBaseline(filename = path.join(PROJECT_ROOT, "upstream.json")) {
  const baseline = JSON.parse(fs.readFileSync(filename, "utf8"));
  if (
    baseline.schemaVersion !== 1 ||
    baseline.repository !== UPSTREAM_REPOSITORY ||
    baseline.ref !== "main" ||
    !Array.isArray(baseline.files)
  ) {
    throw new Error("Unsupported upstream baseline.");
  }
  const seen = new Set();
  for (const file of baseline.files) {
    if (!ALLOWED_FILES.has(file.path) || seen.has(file.path) || !/^[a-f0-9]{40}$/u.test(file.gitBlobSha)) {
      throw new Error("Invalid or duplicate upstream file baseline: " + file.path);
    }
    seen.add(file.path);
  }
  if (seen.size !== ALLOWED_FILES.size)
    throw new Error("The upstream baseline must include the complete reviewed file allowlist.");
  return baseline;
}

/**
 * Compare the reviewed source list against one repository.
 * @param {{baseline?: Baseline, fetchImplementation?: typeof fetch}} [options]
 * @returns {Promise<{path: string, status: "unchanged" | "changed" | "removed", previous: string, current?: string, url?: string}[]>}
 */
export async function compareUpstream({ baseline = readUpstreamBaseline(), fetchImplementation = fetch } = {}) {
  const token = process.env.GITHUB_TOKEN;
  const headers = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "foundryvtt-module-template-upstream-check",
    ...(token ? { Authorization: "Bearer " + token } : {}),
  };
  const results = [];
  for (const file of baseline.files) {
    if (!ALLOWED_FILES.has(file.path) || baseline.repository !== UPSTREAM_REPOSITORY || baseline.ref !== "main") {
      throw new Error("Upstream request is outside the approved file allowlist.");
    }
    const encodedPath = file.path.split("/").map(encodeURIComponent).join("/");
    const url = "https://api.github.com/repos/" + UPSTREAM_REPOSITORY + "/contents/" + encodedPath + "?ref=main";
    const response = await fetchImplementation(url, {
      headers,
      redirect: "error",
      signal: AbortSignal.timeout(15000),
    });
    if (response.status === 404) {
      results.push({ path: file.path, status: "removed", previous: file.gitBlobSha });
      continue;
    }
    if (!response.ok) throw new Error("GitHub returned HTTP " + response.status + " for " + file.path + ".");
    const current = await response.json();
    if (current.type !== "file" || current.path !== file.path || !/^[a-f0-9]{40}$/u.test(current.sha)) {
      throw new Error("Unexpected GitHub file response for " + file.path + ".");
    }
    results.push({
      path: file.path,
      status: current.sha === file.gitBlobSha ? "unchanged" : "changed",
      previous: file.gitBlobSha,
      current: current.sha,
      url: "https://github.com/" + UPSTREAM_REPOSITORY + "/blob/main/" + encodedPath,
    });
  }
  return results;
}

/**
 * Run the command with its parsed CLI options.
 */
async function main() {
  const { values } = parseArgs({
    options: {
      offline: { type: "boolean", default: false },
      json: { type: "boolean", default: false },
    },
  });
  const baseline = readUpstreamBaseline();
  if (values.offline) {
    console.log("Validated " + baseline.files.length + " upstream file baselines without network access.");
    return;
  }
  const results = await compareUpstream({ baseline });
  if (values.json) console.log(JSON.stringify(results, null, 2));
  else {
    console.log("Manual source-file comparison against " + UPSTREAM_REPOSITORY + " (main):");
    for (const item of results) console.log(item.status.padEnd(10) + " " + item.path);
    console.log("No local files were modified. Review changed files before updating the baseline.");
  }
  if (results.some((item) => item.status !== "unchanged")) process.exitCode = 2;
}

if (isMain(import.meta.url)) {
  main().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
