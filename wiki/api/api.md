# Chat Portrait API

The following reference describes the public API in the Foundry VTT 14 source branch. This migration is unreleased; earlier releases may expose different methods.

## Access the API

Enable Chat Portrait in your world and run the following in a script macro:

```js
const module = game.modules.get("chat-portrait");
if (!module?.active) return ui.notifications.warn("Enable Chat Portrait first.");
const api = await module.api.whenReady;
console.log(api.getStatus());
```

## Readiness and settings

| Member | Description |
| --- | --- |
| `id`, `title`, `version` | Installed module identity. |
| `ready`, `status`, `error` | Initialization state and startup error, if any. |
| `whenReady` | Promise resolving to the API instance or rejecting with the startup error. |
| `getStatus()` | Snapshot of module identity, readiness and socket status. |
| `open()`, `openSettings()` | Open the module settings application asynchronously. |
| `socket` | Native Foundry query service. |

```js
await api.openSettings();
```

## Image replacer mappings

| Getter | Asynchronous setter |
| --- | --- |
| `imageReplacerDamageType` | `setImageReplacerDamageType(value)` |
| `imageReplacerWeaponProperties` | `setImageReplacerWeaponProperties(value)` |
| `imageReplacerIconizer` | `setImageReplacerIconizer(value)` |

Getters read saved mappings or the system default and may return an array of objects with `name` and `icon` fields, a string, or undefined. Setters require a serialized mapping string, mark the system as preconfigured and save the corresponding setting. Use a user with permission to change the settings. Inspect and preserve existing mappings before replacing them.

```js
console.log(api.imageReplacerDamageType);
console.log(api.imageReplacerWeaponProperties);
console.log(api.imageReplacerIconizer);
console.log(api.retrieveSystemId());
```

`retrieveSystemId()` returns the matching configured game system ID or `"generic"`.

## Native socket queries

After readiness, `api.socket` provides remote calls through Foundry's native query service. The built-in `getStatus` action is authorized for active callers, subject to Foundry's query permissions.

```js
const status = await api.socket.executeAsGM("getStatus", {}, { timeout: 5000 });
console.log(status);
```

The example requires an active GM. The positional compatibility interface is available through `api.socket.compat`.

## Hooks and integrations

See the [Hooks section of the README](../../README.md#hooks) for the documented `ChatPortraitEnabled` and `ChatPortraitReplaceData` integration hooks and custom portrait data examples. Those examples are retained from earlier versions and should be checked against the installed version.

## Source and developer reference

- [Module lifecycle API](../../src/scripts/api.js)
- [Portrait settings API](../../src/scripts/portrait-api.js)
- [Native query handlers](../../src/scripts/socket/handlers.js)
- [Build and development commands](../../build/README.md)

Run `npm run types` to generate declarations and `npm run docs` to generate the developer reference from the source checkout.
