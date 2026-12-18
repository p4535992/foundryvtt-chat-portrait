# Developing Chat Portrait

## Local setup

Chat Portrait uses [Foundry VTT Module Template at fccac9c](https://github.com/p4535992/foundryvtt-module-template/tree/fccac9c79d5cc3ba3a327fb2afb4a1d79937a8ba).

Use Node.js from `.nvmrc` and the npm version in the `packageManager` field of `package.json`. Run `npm ci` to install dependencies and enable Prettier on staged files before each local commit. Run `npm run check` for lint, formatting, generated declarations, documentation, tests, production build and distribution verification. The installable output is `dist/chat-portrait/`. For a local world, copy `foundryconfig.example.json` to `foundryconfig.json`, configure your Foundry Data path, run `npm run dev`, then `npm run link`. Use `npm run watch` while editing.

Chat Portrait's settings methods retain their original names. The client diagnostic setting uses the key `clientDebug`, and the module settings page offers a **Report an issue** entry that opens the issue tracker declared by `module.json`. Macros can access the module through `game.modules.get("chat-portrait").api`, await `api.whenReady` and use the native query service through `api.socket`.

Run **Actions → Check → Run workflow** for a standalone check. To publish, start **Create Release** manually and select a version and a stable or prerelease channel. The release runs the same checks before packaging. Add a dated section for that version to [CHANGELOG.md](../CHANGELOG.md) before preparing a release. The published assets are `module.json` and `module.zip`.

See the [build commands](../build/README.md) for staging, packaging, compendiums and module linking.

## Adding support for a game system

1. Check the shared rules in [chat-portrait-core.css](../src/styles/chat-portrait-core.css). They match the system ID suffix on CSS classes.
2. Add system-specific overrides in `src/styles/chat-portrait-style-<system-id>.css`. See the [dnd5e stylesheet](../src/styles/chat-portrait-style-dnd5e.css) for an example.
3. Register the system ID in [systems.js](../src/scripts/portrait/systems.js) if it is missing. Test the result in Foundry with the target system active.

## Hooks

These integration examples come from previous versions. Verify them against the installed version before relying on them.

### ChatPortraitEnabled

Returning `false` from the hook leaves the message with Foundry’s default rendering. This example skips portrait styling for a particular speaker alias.

```js
Hooks.on("ChatPortraitEnabled", (chatMessage, html, speakerInfo) => {
    if (speakerInfo?.alias === "Narrator") return false;
});
```

### ChatPortraitReplaceData

Set `customIconPortraitImage` on the supplied data object to choose a custom portrait. The example below checks the speaker’s actor sheet.

```js
Hooks.on("ChatPortraitReplaceData", (chatPortraitCustomData, chatMessage) => {
    const speaker = ChatMessage.getSpeakerActor(chatMessage.data.speaker);
    if ("KW_WarfareUnitSheet" === speaker?.sheet?.constructor.name) {
        chatPortraitCustomData.customIconPortraitImage = "systems/dnd5e/icons/skills/red_31.jpg";
    }
    return chatPortraitCustomData;
});
```

![hooks feature](images/hooks_feature.png)

## Source and API conventions

The runtime uses JavaScript ES modules under `src/`, with `module.js` as its entry point. Keep `module.json`, `lang/`, `styles/`, `templates/`, `assets/` and `scripts/` under `src/`. Keep the Node development, build and release scripts in `build/`. Use typed JSDoc with type-only JSDoc imports for public contracts. Run the declaration consumer and TypeDoc checks before a release. Write documentation, comments, workflow labels and source translations in English.

The three authored sources of module identity are `src/module.json`, `package.json` and `src/scripts/constants.js`. Export `MODULE_ID`, `MODULE_TITLE` and `MODULE_VERSION` as literals consistent with the metadata. Derive paths and keys from those constants. Use `chat-portrait` as the root key in every `src/lang/*.json` file. Build, watch and hot reload validate the root and copy each file unchanged. Vite injects the Sass variable `$module-id`.

Keep application classes and template filenames generic. Use `ModuleSettingsApplication` with the registered client debug setting and register Handlebars helpers through the module-scoped registry during `init`. Keep lifecycle handlers short and expose asynchronous readiness through `ModuleApi`. Keep libWrapper optional for the module’s own wrappers and leave demonstration patches disabled. Keep the [build command reference](../build/README.md) up to date.

The public service is `game.modules.get(MODULE_ID).api.socket`. After `api.whenReady` resolves, `game.modules.get(MODULE_ID).socket` exposes the same instance. Preserve the core boolean socket flag in the source manifest and after serialization. Install the alias only on a recognized property shape and verify its behavior in a running Foundry world.

`ModuleSocket` uses native Foundry 14 queries without a socketlib dependency or fallback. Actions default to GM callers. Broader authorization must be explicit, use the caller supplied by core and respect `QUERY_USER`. Keep payloads and results JSON-compatible, including individual settled results for multi-user calls. A timeout ends the wait. Treat delivery and cancellation as unknown, and leave retries of mutations to the caller.

The optional cached `SocketlibProxy` at `.compat` accepts variadic arguments and leaves the native payload/options signatures intact. `executeAsGM` and `executeAsUser` return results. `executeFor*` starts broadcasts and reports later failures through `onError`. Retain the GM default, explicit `true` policy results, frozen canonical sender context and ownership checks on cleanup. Reserve `compat-` and `compat_` for adapter actions. Compatibility is limited to the documented instance methods. It introduces no socketlib globals, readiness events, factories or wire protocol.

## Release and maintenance

Keep source metadata and `MODULE_VERSION` synchronized. Record changes in English under `Unreleased` in `CHANGELOG.md` and prepare a dated, human-written entry for the version selected in **Create Release**. Use an unprefixed semantic version for source metadata and tags, such as `14.0.0` for stable or `14.0.1-rc.1` for prerelease. The workflow stamps the requested version into generated artifacts only. Generate the English installation section from `.github/RELEASE_TEMPLATE.md`.

Build the installable module in `dist/<module-id>/`. Prepare a release in a clean staging directory to protect live compendium data. Attach `module.json` and `module.zip`, with `<module-id>/` as the archive root and byte-identical copies of the manifest inside and outside the ZIP. Point `download` to the exact tag. Stable releases use the stable manifest feed. Prerelease manifests point to their own tags.

Publication validates the selected commit, creates its tag or verifies the existing tag already points there, then verifies both uploaded assets before publishing the draft. Published releases are immutable. Retain all upstream licenses and credits in the source and distribution. The package declares `main: "module.js"` and `license: "SEE LICENSE IN LICENSE"`. The license files contain the applicable terms.

When adopting upstream changes, preserve local architectural decisions and record the reviewed template file hashes in `upstream.json`. Lock dependencies, pin workflow actions to reviewed revisions and keep EditorConfig indentation consistent with Prettier. Test build or release changes with behavioral tests and package validation. Record the results of a real Foundry smoke test separately from source checks.

## README guidelines

Write the [README](../README.md) for GMs and players. Keep installation, configuration, examples, compatibility, support and credits there. When updating the project or importing template changes, keep the source layout, internal implementation, build commands, checks and release instructions in this guide. Record release history in [CHANGELOG.md](../CHANGELOG.md).
