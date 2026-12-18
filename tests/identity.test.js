/**
 * Exercise module identity and translation validation.
 * @module
 */

import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { runBuild } from "../build/build.js";
import { PROJECT_ROOT } from "../build/config.js";
import { parseLanguageSource, validateProjectIdentity } from "../build/identity.js";

/**
 * Create the isolated state shared by this suite.
 * @param {import("node:test").TestContext} t
 * @param {{constants?: Record<string, unknown>, packageJson?: Record<string, unknown>}} [options]
 */
async function fixture(t, { constants = {}, packageJson = {} } = {}) {
  const parent = path.join(PROJECT_ROOT, ".test-tmp");
  await fs.mkdir(parent, { recursive: true });
  const root = await fs.mkdtemp(path.join(parent, "identity-"));
  t.after(() => fs.rm(root, { recursive: true, force: true }));
  await fs.mkdir(path.join(root, "src", "scripts"), { recursive: true });
  await fs.writeFile(
    path.join(root, "src", "module.json"),
    JSON.stringify({ id: "identity-fixture", title: "Identity Fixture", version: "1.0.0" }),
  );
  await fs.writeFile(
    path.join(root, "package.json"),
    JSON.stringify({
      name: "identity-fixture",
      version: "1.0.0",
      type: "module",
      main: "module.js",
      license: "SEE LICENSE IN LICENSE",
      ...packageJson,
    }),
  );
  const values = {
    MODULE_ID: "identity-fixture",
    MODULE_TITLE: "Identity Fixture",
    MODULE_VERSION: "1.0.0",
    MODULE_PATH: "modules/identity-fixture",
    ...constants,
  };
  await fs.writeFile(
    path.join(root, "src", "scripts", "constants.js"),
    Object.entries(values)
      .map(([key, value]) => `export const ${key} = ${JSON.stringify(value)};`)
      .join("\n") + "\n",
  );
  return root;
}

test("literal project identity validates without Foundry globals or manifest imports", async (t) => {
  const projectRoot = await fixture(t);
  const result = await validateProjectIdentity({ projectRoot });
  assert.equal(result.constants.MODULE_ID, result.manifest.id);
  assert.equal(result.constants.MODULE_TITLE, result.manifest.title);
  assert.equal(result.constants.MODULE_VERSION, result.packageJson.version);
});

test("identity validation identifies each conflicting project field", async (t) => {
  const cases = [
    { constants: { MODULE_ID: "another-module" }, message: /MODULE_ID must match/ },
    { constants: { MODULE_TITLE: "Another Title" }, message: /MODULE_TITLE must match/ },
    { constants: { MODULE_VERSION: "2.0.0" }, message: /MODULE_VERSION must match/ },
    { constants: { MODULE_PATH: "modules/another-module" }, message: /MODULE_PATH must derive/ },
    { packageJson: { name: "another-module" }, message: /package.json name must match/ },
    { packageJson: { version: "2.0.0" }, message: /package.json version must match/ },
    { packageJson: { main: "src/module.js" }, message: /main must be module.js/ },
    { packageJson: { license: "MIT" }, message: /license must be SEE LICENSE IN LICENSE/ },
  ];
  for (const entry of cases) {
    await t.test(String(entry.message), async (t) => {
      const projectRoot = await fixture(t, entry);
      await assert.rejects(validateProjectIdentity({ projectRoot }), entry.message);
    });
  }
});

test("translations use the manifest ID and preserve literal text", () => {
  const value = { "my-module": { Title: "Settings", Literal: "old-module", Nested: { "my-module": "Text" } } };
  const source = Buffer.from(JSON.stringify(value));
  assert.deepEqual(parseLanguageSource(source, { moduleId: "my-module" }), value);
});

test("translations reject missing, stale, additional and non-object roots", () => {
  for (const value of [
    null,
    {},
    [],
    { "old-module": {} },
    { "my-module": {}, other: {} },
    { "my-module": [] },
    { "my-module": "text" },
  ]) {
    assert.throws(
      () =>
        parseLanguageSource(Buffer.from(JSON.stringify(value)), { moduleId: "my-module", filename: "lang/en.json" }),
      /lang\/en.json.*my-module/u,
    );
  }
});

test("the actual runtime builds for a new identity and matching translation roots", async (t) => {
  const parent = path.join(PROJECT_ROOT, ".test-tmp");
  await fs.mkdir(parent, { recursive: true });
  const projectRoot = await fs.mkdtemp(path.join(parent, "actual-runtime-copy-"));
  t.after(() => fs.rm(projectRoot, { recursive: true, force: true }));
  const sourceRoot = path.join(PROJECT_ROOT, "src");
  const copiedSource = path.join(projectRoot, "src");

  /**
   * Read fixture files recursively for comparison.
   * @param {string} directory
   * @param {string} [prefix]
   */
  async function readTree(directory, prefix = "") {
    const files = new Map();
    for (const entry of await fs.readdir(directory, { withFileTypes: true })) {
      const filename = path.join(directory, entry.name);
      const relative = prefix + entry.name;
      assert.equal(entry.isSymbolicLink(), false, relative);
      if (entry.isDirectory()) {
        for (const [name, bytes] of await readTree(filename, relative + "/")) files.set(name, bytes);
      } else if (entry.isFile()) files.set(relative, await fs.readFile(filename));
    }
    return files;
  }

  const originals = await readTree(sourceRoot);
  await fs.cp(sourceRoot, copiedSource, { recursive: true });
  for (const filename of ["package.json", "README.md", "LICENSE", "CHANGELOG.md"]) {
    await fs.copyFile(path.join(PROJECT_ROOT, filename), path.join(projectRoot, filename));
  }

  const originalManifest = JSON.parse(originals.get("module.json").toString("utf8"));
  const newId = "copied-runtime-regression";
  const newTitle = "Copied Runtime Regression";
  const manifest = { ...originalManifest, id: newId, title: newTitle };
  const packageJson = JSON.parse(await fs.readFile(path.join(projectRoot, "package.json"), "utf8"));
  await fs.writeFile(path.join(copiedSource, "module.json"), JSON.stringify(manifest));
  await fs.writeFile(path.join(projectRoot, "package.json"), JSON.stringify({ ...packageJson, name: newId }));
  const identityValues = { MODULE_ID: newId, MODULE_TITLE: newTitle };
  const constants = originals
    .get("scripts/constants.js")
    .toString("utf8")
    .replace(
      /^export\s+const\s+(MODULE_ID|MODULE_TITLE)\s*=\s*("(?:\\[\s\S]|[^"\\])*"|'(?:\\[\s\S]|[^'\\])*')\s*;/gmu,
      (_declaration, name) => `export const ${name} = ${JSON.stringify(identityValues[name])};`,
    );
  await fs.writeFile(path.join(copiedSource, "scripts/constants.js"), constants);

  for (const { path: filename } of manifest.languages) {
    const source = JSON.parse(originals.get(filename).toString("utf8"));
    assert.deepEqual(Object.keys(source), [originalManifest.id]);
    const updated = Buffer.from(JSON.stringify({ [newId]: source[originalManifest.id] }));
    await fs.writeFile(path.join(copiedSource, filename), updated);
    originals.set(filename, updated);
  }

  await runBuild({ projectRoot });
  const output = path.join(projectRoot, "dist", newId);
  assert.ok((await fs.stat(path.join(output, "templates/module-settings.hbs"))).isFile());
  assert.equal(
    JSON.parse(await fs.readFile(path.join(output, "module.json"), "utf8")).version,
    originalManifest.version,
  );
  for (const language of manifest.languages) {
    const built = await fs.readFile(path.join(output, language.path));
    assert.deepEqual(built, originals.get(language.path));
    assert.deepEqual(Object.keys(JSON.parse(built.toString("utf8"))), [newId]);
  }
  const stylesheet = await fs.readFile(path.join(output, "styles/module.css"), "utf8");
  assert.ok(stylesheet.includes(`.${newId}`));
  assert.equal(stylesheet.includes(`.${originalManifest.id} .module-settings`), false);
  const javascript = [...(await readTree(output))]
    .filter(([filename]) => filename.endsWith(".js"))
    .map(([, bytes]) => bytes.toString("utf8"))
    .join("\n");
  assert.ok(javascript.includes(newId));
  assert.ok(javascript.includes(newTitle));
  assert.ok(javascript.includes("templates/module-settings.hbs"));
  assert.equal(javascript.includes(`modules/${originalManifest.id}/templates/module-settings.hbs`), false);
  for (const [filename, bytes] of originals) {
    if (["module.json", "scripts/constants.js"].includes(filename)) continue;
    assert.deepEqual(await fs.readFile(path.join(copiedSource, filename)), bytes, filename);
  }
});
