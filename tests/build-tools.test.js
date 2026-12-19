/**
 * Exercise builds, resource watching, local linking and pack tools.
 * @module
 */

import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import { EventEmitter } from "node:events";
import { cleanModuleDirectory, prepareModuleDirectory } from "../build/clean.js";
import { createResourcesPlugin, runBuild, syncStaticResources, watchStaticResources } from "../build/build.js";
import { PROJECT_ROOT, getModuleDirectory, readManifest } from "../build/config.js";
import { checkSource } from "../build/check-source.js";
import { checkDistribution } from "../build/check-dist.js";
import { linkModule } from "../build/link.js";
import { createFoundryLaunch, startFoundry } from "../build/foundry.js";
import { getPackJobs, runPacks } from "../build/packs.js";

/**
 * Create a fixture file and any missing parent directories.
 * @param {string} file
 * @param {string | Uint8Array} content
 */
async function write(file, content) {
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, content);
}

/**
 * Check whether a fixture path exists.
 * @param {string} file
 */
async function exists(file) {
  return Boolean(await fs.stat(file).catch(() => null));
}

/**
 * Create the isolated state shared by this suite.
 * @param {import("node:test").TestContext} t
 */
async function fixture(t) {
  const temporaryRoot = path.join(PROJECT_ROOT, ".test-tmp");
  await fs.mkdir(temporaryRoot, { recursive: true });
  const root = await fs.mkdtemp(path.join(temporaryRoot, "build-"));
  t.after(() => fs.rm(root, { recursive: true, force: true }));
  const manifest = {
    id: "old-module",
    title: "Old Module",
    description: "Old description",
    version: "0.1.0",
    packs: [],
    url: "https://github.com/example/old-module",
    readme: "https://github.com/example/old-module/blob/main/README.md",
    license: "https://github.com/example/old-module/blob/main/LICENSE",
    esmodules: ["module.js"],
    styles: ["styles/module.css"],
    languages: [{ lang: "en", name: "English", path: "lang/en.json" }],
  };
  await write(path.join(root, "src/module.json"), JSON.stringify(manifest));
  await write(
    path.join(root, "src/module.js"),
    'import "./styles/module.scss";\nexport { MODULE_ID } from "./scripts/constants.js";\n',
  );
  await write(
    path.join(root, "src/scripts/constants.js"),
    'export const MODULE_ID = "old-module";\nexport const MODULE_TITLE = "Old Module";\nexport const MODULE_VERSION = "0.1.0";\nexport const MODULE_PATH = `modules/${MODULE_ID}`;\n',
  );
  await write(path.join(root, "src/styles/module.scss"), ".#{$module-id} { color: red; }\n");
  await write(
    path.join(root, "src/lang/en.json"),
    JSON.stringify({ "old-module": { title: "Module settings", literal: "old-module" } }),
  );
  await write(
    path.join(root, "src/templates/application.hbs"),
    '<section class="module-application">Unrelated old-module content</section>\n',
  );
  await write(path.join(root, "src/assets/image.png"), Buffer.from([0, 255, 128, ...Buffer.from("old-module"), 0]));
  await write(
    path.join(root, "package.json"),
    JSON.stringify({
      name: "old-module",
      version: "0.1.0",
      description: "Old description",
      type: "module",
      main: "module.js",
      license: "SEE LICENSE IN LICENSE",
    }),
  );
  await write(path.join(root, "README.md"), "# Old Module\nOld description\nhttps://github.com/example/old-module\n");
  await write(path.join(root, "tests/sample.js"), "export {};");
  await write(path.join(root, "src/assets/tests/fixture.txt"), "fixture");
  await write(path.join(root, "wiki/runtime.md"), "# Old Module runtime\n\nUse old-module.\n");
  await write(path.join(root, "build/example-helper.js"), 'export const moduleId = "old-module";\n');
  await write(
    path.join(root, "CHANGELOG.md"),
    "# Changelog\n\n## [0.1.0] - 2026-11-19\n\n- Added Old Module (`old-module`).\n\n[0.1.0]: https://github.com/example/old-module/releases/tag/v0.1.0\n",
  );
  return root;
}

test("cleanup refuses an unowned directory without deleting its contents", async (t) => {
  const root = await fixture(t);
  const sentinel = path.join(root, "dist/old-module/keep.txt");
  await write(sentinel, "user data");
  await assert.rejects(cleanModuleDirectory({ projectRoot: root }), /unowned directory/);
  assert.equal(await fs.readFile(sentinel, "utf8"), "user data");
});

test("cleanup removes only managed module output and preserves live packs", async (t) => {
  const root = await fixture(t);
  const output = await prepareModuleDirectory({ projectRoot: root });
  await write(path.join(output, "module.js"), "stale");
  await write(path.join(output, "packs/demo/document.bin"), "live data");
  await write(path.join(root, "dist/unrelated/user.txt"), "unrelated");
  await cleanModuleDirectory({ projectRoot: root });
  assert.equal(await exists(path.join(output, "module.js")), false);
  assert.equal(await fs.readFile(path.join(output, "packs/demo/document.bin"), "utf8"), "live data");
  assert.equal(await fs.readFile(path.join(root, "dist/unrelated/user.txt"), "utf8"), "unrelated");
});

test("cleanup refuses a linked output directory", async (t) => {
  const root = await fixture(t);
  const actual = path.join(root, "user-data");
  await fs.mkdir(actual);
  await fs.mkdir(path.join(root, "dist"));
  await fs.symlink(actual, getModuleDirectory("dist", root), process.platform === "win32" ? "junction" : "dir");
  await assert.rejects(cleanModuleDirectory({ projectRoot: root }), /symbolic link/);
  assert.equal(await exists(actual), true);
});

test("static copying excludes source code and synchronizes additions and deletions", async (t) => {
  const root = await fixture(t);
  const sourceRoot = path.join(root, "src");
  const targetRoot = await prepareModuleDirectory({ projectRoot: root });
  await syncStaticResources({ sourceRoot, targetRoot, expectedId: "old-module" });
  assert.equal(await exists(path.join(targetRoot, "scripts")), false);
  assert.equal(await exists(path.join(targetRoot, "styles")), false);
  assert.deepEqual(
    await fs.readFile(path.join(targetRoot, "assets/image.png")),
    await fs.readFile(path.join(sourceRoot, "assets/image.png")),
  );
  await fs.rm(path.join(sourceRoot, "templates/application.hbs"));
  await write(path.join(sourceRoot, "templates/new/nested.hbs"), "New content");
  await write(path.join(sourceRoot, "lang/en.json"), '{"old-module":{"updated":"yes"}}');
  await syncStaticResources({ sourceRoot, targetRoot, expectedId: "old-module" });
  assert.equal(await exists(path.join(targetRoot, "templates/application.hbs")), false);
  assert.equal(await fs.readFile(path.join(targetRoot, "templates/new/nested.hbs"), "utf8"), "New content");
  assert.deepEqual(JSON.parse(await fs.readFile(path.join(targetRoot, "lang/en.json"), "utf8")), {
    "old-module": { updated: "yes" },
  });
});

test("resource mirroring preserves Vite-generated assets in their separate namespace", async (t) => {
  const root = await fixture(t);
  const plugin = createResourcesPlugin({ projectRoot: root });
  await plugin.buildStart();
  const generated = path.join(root, "dist/old-module/scripts/generated-assets/imported-icon-hash.svg");
  await write(generated, "<svg></svg>");
  await plugin.writeBundle();
  assert.equal(await fs.readFile(generated, "utf8"), "<svg></svg>");
  assert.equal(await exists(path.join(root, "dist/old-module/assets/image.png")), true);
  const excluded = ["wiki", "tests", "assets/tests", "README.md", "CHANGELOG.md", "LICENSE", "THIRD_PARTY_NOTICES.md"];
  for (const name of excluded) {
    assert.equal(await exists(path.join(root, "dist/old-module", name)), false, name);
  }
  assert.equal(await exists(path.join(root, "dist/old-module/docs")), false);
  assert.equal(await exists(path.join(root, "dist/old-module/build")), false);
});

/**
 * Wait for an observable asynchronous condition.
 * @param {() => boolean | Promise<boolean>} check
 */
async function waitUntil(check) {
  const deadline = Date.now() + 4000;
  while (!(await check())) {
    if (Date.now() > deadline) throw new Error("Timed out waiting for a file watcher update.");
    await new Promise((resolve) => setTimeout(resolve, 20));
  }
}

test("watcher copies newly created resources and removes deleted resources", async (t) => {
  const root = await fixture(t);
  const sourceRoot = path.join(root, "src");
  const targetRoot = await prepareModuleDirectory({ projectRoot: root });
  await syncStaticResources({ sourceRoot, targetRoot, expectedId: "old-module" });
  const errors = [];
  const close = watchStaticResources({
    sourceRoot,
    targetRoot,
    expectedId: "old-module",
    debounce: 10,
    onError: (error) => errors.push(error),
  });
  t.after(close);
  const file = path.join(sourceRoot, "templates/fresh.hbs");
  const copied = path.join(targetRoot, "templates/fresh.hbs");
  await write(file, "First");
  await waitUntil(() => exists(copied));
  await write(file, "Second");
  await waitUntil(async () => (await fs.readFile(copied, "utf8")) === "Second");
  await fs.rm(file);
  await waitUntil(async () => !(await exists(copied)));
  const language = path.join(sourceRoot, "lang/it.json");
  const copiedLanguage = path.join(targetRoot, "lang/it.json");
  await write(language, JSON.stringify({ "old-module": { title: "First translation" } }));
  await waitUntil(() => exists(copiedLanguage));
  assert.deepEqual(JSON.parse(await fs.readFile(copiedLanguage, "utf8")), {
    "old-module": { title: "First translation" },
  });
  await write(language, JSON.stringify({ "old-module": { title: "Updated translation" } }));
  await waitUntil(
    async () => JSON.parse(await fs.readFile(copiedLanguage, "utf8"))["old-module"].title === "Updated translation",
  );
  await fs.rm(language);
  await waitUntil(async () => !(await exists(copiedLanguage)));
  assert.deepEqual(errors, []);
});

test("source checks and static copying reject a stale language root", async (t) => {
  const root = await fixture(t);
  const sourceRoot = path.join(root, "src");
  const targetRoot = path.join(root, "dist/old-module");
  const file = path.join(sourceRoot, "lang/en.json");
  const invalid = '{"unrelated-module":{"title":"Test"}}';
  await write(file, invalid);
  await assert.rejects(checkSource({ projectRoot: root }), /lang\/en.json.*old-module/u);
  await assert.rejects(syncStaticResources({ sourceRoot, targetRoot }), /lang\/en.json.*old-module/u);
  assert.equal(await fs.readFile(file, "utf8"), invalid);
});

test("build and hot mode serve the exact source translation bytes", async (t) => {
  const root = await fixture(t);
  const authored = Buffer.from('{ "copied-module": { "title": "Module settings", "literal": "old-module" } }\n');
  await write(path.join(root, "src/lang/en.json"), authored);
  const preserved = [
    "src/lang/en.json",
    "src/styles/module.scss",
    "src/templates/application.hbs",
    "src/assets/image.png",
  ];
  const originals = new Map(
    await Promise.all(preserved.map(async (file) => [file, await fs.readFile(path.join(root, file))])),
  );
  const manifest = { ...readManifest(root), id: "copied-module", title: "Copied Module", version: "2.0.0" };
  const packageJson = JSON.parse(await fs.readFile(path.join(root, "package.json"), "utf8"));
  await fs.writeFile(path.join(root, "src/module.json"), JSON.stringify(manifest));
  await fs.writeFile(
    path.join(root, "package.json"),
    JSON.stringify({ ...packageJson, name: manifest.id, version: manifest.version }),
  );
  await fs.writeFile(
    path.join(root, "src/scripts/constants.js"),
    [
      `export const MODULE_ID = ${JSON.stringify(manifest.id)};`,
      `export const MODULE_TITLE = ${JSON.stringify(manifest.title)};`,
      `export const MODULE_VERSION = ${JSON.stringify(manifest.version)};`,
      "export const MODULE_PATH = `modules/${MODULE_ID}`;",
      "",
    ].join("\n"),
  );

  assert.equal((await checkSource({ projectRoot: root })).moduleId, manifest.id);
  await runBuild({ projectRoot: root });
  const output = getModuleDirectory("dist", root);
  const builtLanguage = await fs.readFile(path.join(output, "lang/en.json"));
  assert.deepEqual(builtLanguage, authored);
  assert.deepEqual(JSON.parse(builtLanguage.toString("utf8")), {
    "copied-module": { title: "Module settings", literal: "old-module" },
  });
  const stylesheet = await fs.readFile(path.join(output, "styles/module.css"), "utf8");
  assert.match(stylesheet, /\.copied-module\s*\{/u);
  assert.doesNotMatch(stylesheet, /\.old-module\s*\{/u);
  for (const [file, bytes] of originals) assert.deepEqual(await fs.readFile(path.join(root, file)), bytes, file);

  const plugin = createResourcesPlugin({ projectRoot: root, mode: "development" });
  let middleware;
  const errors = [];
  await plugin.configureServer({
    httpServer: new EventEmitter(),
    middlewares: {
      use(handler) {
        middleware = handler;
      },
    },
    ws: { send() {} },
    config: {
      logger: {
        error(error) {
          errors.push(error);
        },
      },
    },
  });
  t.after(() => plugin.closeWatcher());
  let served;
  await middleware(
    { url: "/modules/copied-module/lang/en.json" },
    {
      setHeader() {},
      end(bytes) {
        served = bytes;
      },
    },
    (error) => {
      throw error ?? new Error("Language request fell through the module middleware.");
    },
  );
  assert.deepEqual(served, builtLanguage);
  assert.deepEqual(errors, []);
});

test("identity mismatches stop a build before cleaning an existing managed output", async (t) => {
  const root = await fixture(t);
  const output = await prepareModuleDirectory({ projectRoot: root });
  const sentinel = path.join(output, "module.js");
  await fs.writeFile(sentinel, "Keep the working build.\n");
  const filename = path.join(root, "src/scripts/constants.js");
  const source = await fs.readFile(filename, "utf8");
  await fs.writeFile(filename, source.replace('MODULE_ID = "old-module"', 'MODULE_ID = "different-module"'));
  await assert.rejects(runBuild({ projectRoot: root }), /MODULE_ID must match/);
  assert.equal(await fs.readFile(sentinel, "utf8"), "Keep the working build.\n");
});

test("a watcher refuses to emit after the module ID changes", async (t) => {
  const root = await fixture(t);
  const plugin = createResourcesPlugin({ projectRoot: root, watchMode: true });
  for (const relative of ["src/module.json", "package.json", "src/scripts/constants.js", "src/lang/en.json"]) {
    const file = path.join(root, relative);
    await write(file, (await fs.readFile(file, "utf8")).replaceAll("old-module", "new-module"));
  }
  await assert.rejects(plugin.buildStart(), /module id changed.*Stop the watcher/u);
  assert.equal(await exists(path.join(root, "dist/new-module")), false);
});

/**
 * Prepare a temporary module and Foundry data directory.
 * @param {import("node:test").TestContext} t
 */
async function linkFixture(t) {
  const root = await fixture(t);
  const output = await prepareModuleDirectory({ projectRoot: root });
  await write(path.join(output, "module.json"), JSON.stringify(readManifest(root)));
  const dataPath = path.join(root, "Foundry user data", "Data");
  await fs.mkdir(dataPath, { recursive: true });
  return { root, config: { dataPath } };
}

test("link is idempotent and refuses a real module directory", async (t) => {
  const { root, config } = await linkFixture(t);
  const first = await linkModule({ projectRoot: root, config });
  assert.equal(first.created, true);
  assert.equal((await linkModule({ projectRoot: root, config })).created, false);
  await fs.unlink(first.linkPath);
  await write(path.join(first.linkPath, "keep.txt"), "installed module");
  await assert.rejects(linkModule({ projectRoot: root, config }), /Refusing to replace/);
  assert.equal(await fs.readFile(path.join(first.linkPath, "keep.txt"), "utf8"), "installed module");
});

test("link refuses to silently repoint an existing link", async (t) => {
  const { root, config } = await linkFixture(t);
  const modules = path.join(config.dataPath, "modules");
  const elsewhere = path.join(root, "elsewhere");
  await fs.mkdir(modules);
  await fs.mkdir(elsewhere);
  const linkPath = path.join(modules, "old-module");
  await fs.symlink(elsewhere, linkPath, process.platform === "win32" ? "junction" : "dir");
  await assert.rejects(linkModule({ projectRoot: root, config }), /points elsewhere/);
  assert.equal(await fs.realpath(linkPath), await fs.realpath(elsewhere));
});

test("Foundry launcher preserves spaces and literal shell characters in arguments", async (t) => {
  const { root, config } = await linkFixture(t);
  const entry = path.join(root, "fake Foundry.mjs");
  const captured = path.join(root, "captured arguments.json");
  await write(
    entry,
    'import fs from "node:fs"; fs.writeFileSync(process.argv[2], JSON.stringify(process.argv.slice(3)));',
  );
  const fullConfig = {
    ...config,
    versions: { 14: { entry, args: [captured, "--literal=$(not-a-command); untouched"] } },
  };
  const launch = createFoundryLaunch(fullConfig, "14");
  assert.equal(launch.args[0], entry);
  assert.equal(await startFoundry(fullConfig, "14"), 0);
  assert.deepEqual(JSON.parse(await fs.readFile(captured, "utf8")), [
    "--literal=$(not-a-command); untouched",
    `--dataPath=${path.dirname(config.dataPath)}`,
  ]);
});

test("pack path validation prevents traversal and missing inputs fail before loading the CLI", async (t) => {
  const root = await fixture(t);
  const manifest = readManifest(root);
  manifest.packs = [{ name: "demo", path: "../outside" }];
  await write(path.join(root, "src/module.json"), JSON.stringify(manifest));
  assert.throws(() => getPackJobs({ projectRoot: root }), /must use a path/);
  manifest.packs[0].path = "packs/demo";
  await write(path.join(root, "src/module.json"), JSON.stringify(manifest));
  await assert.rejects(runPacks({ projectRoot: root }), /Missing pack input/);
});

test("pack compilation uses separate source/output paths and requires explicit overwrite", async (t) => {
  const root = await fixture(t);
  const manifest = readManifest(root);
  manifest.packs = [{ name: "demo", path: "packs/demo" }];
  await write(path.join(root, "src/module.json"), JSON.stringify(manifest));
  await write(path.join(root, "packs-src/demo/document.json"), '{"_id":"example"}');
  let calls = 0;
  const cli = {
    async compilePack(source, destination) {
      calls += 1;
      assert.equal(source, path.join(root, "packs-src/demo"));
      await write(path.join(destination, "CURRENT"), "fixture");
    },
  };
  await runPacks({ projectRoot: root, cli });
  assert.equal(calls, 1);
  await assert.rejects(runPacks({ projectRoot: root, cli }), /--force/);
  assert.equal(calls, 1);
  await cleanModuleDirectory({ projectRoot: root });
  assert.equal(await exists(path.join(root, "dist/old-module/packs/demo/CURRENT")), true);
});

test("single-pack selection leaves other packs alone and rejects unknown names", async (t) => {
  const root = await fixture(t);
  const manifest = readManifest(root);
  manifest.packs = [
    { name: "demo", path: "packs/demo" },
    { name: "other", path: "packs/other" },
  ];
  await write(path.join(root, "src/module.json"), JSON.stringify(manifest));
  await write(path.join(root, "packs-src/demo/document.json"), '{"_id":"example"}');
  const calls = [];
  const cli = {
    async compilePack(source, destination) {
      calls.push({ source, destination });
      await write(path.join(destination, "CURRENT"), "fixture");
    },
  };
  await runPacks({ projectRoot: root, pack: "demo", cli });
  assert.equal(calls.length, 1);
  assert.equal(calls[0].source, path.join(root, "packs-src/demo"));
  assert.equal(await exists(path.join(root, "dist/old-module/packs/other")), false);
  assert.throws(() => getPackJobs({ projectRoot: root, pack: "unknown" }), /Unknown declared pack/);
  await assert.rejects(runPacks({ projectRoot: root, pack: "unknown", cli }), /Unknown declared pack/);
  assert.equal(calls.length, 1);
});

test("distribution checks compile declared source packs without using or replacing live databases", async (t) => {
  const root = await fixture(t);
  const manifest = readManifest(root);
  manifest.compatibility = { minimum: "14" };
  await write(path.join(root, "LICENSE"), "Test license");
  manifest.packs = [{ name: "scenes", label: "Scenes", type: "Scene", path: "packs/scenes" }];
  await write(path.join(root, "src/module.json"), JSON.stringify(manifest));
  const source = path.join(root, "packs-src/scenes");
  const sceneId = "DemoScene0000001";
  await write(
    path.join(source, "scene.json"),
    JSON.stringify({ _id: sceneId, _key: `!scenes!${sceneId}`, name: "Hall" }),
  );
  await runBuild({ projectRoot: root });

  const live = path.join(getModuleDirectory("dist", root), "packs/scenes");
  assert.equal((await checkDistribution({ projectRoot: root })).manifest.id, manifest.id);
  assert.equal(await exists(live), false);

  const sentinel = path.join(live, "live-only.test.js");
  await write(sentinel, "Live compendium data");
  assert.equal((await checkDistribution({ projectRoot: root })).manifest.id, manifest.id);
  await fs.rm(source, { recursive: true });
  await assert.rejects(checkDistribution({ projectRoot: root }), /Missing pack input directory/);
  assert.deepEqual(await fs.readdir(live), ["live-only.test.js"]);
  assert.equal(await fs.readFile(sentinel, "utf8"), "Live compendium data");
});
