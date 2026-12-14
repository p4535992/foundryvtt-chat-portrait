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

| Member                     | Description                                                                |
| -------------------------- | -------------------------------------------------------------------------- |
| `id`, `title`, `version`   | Installed module identity.                                                 |
| `ready`, `status`, `error` | Initialization state and startup error, if any.                            |
| `whenReady`                | Promise resolving to the API instance or rejecting with the startup error. |
| `getStatus()`              | Snapshot of module identity, readiness and socket status.                  |
| `open()`, `openSettings()` | Open the module settings application asynchronously.                       |
| `socket`                   | Native Foundry query service.                                              |

```js
await api.openSettings();
```

## System resolution

| Member               | Description                                                                                  |
| -------------------- | -------------------------------------------------------------------------------------------- |
| `retrieveSystemId()` | Returns the game system id when the module ships a stylesheet for it, otherwise `"generic"`. |

```js
console.log(api.retrieveSystemId());
```

The returned value is the suffix of every class the module adds to a chat message, for example
`chat-portrait-message-portrait-dnd5e`, and selects the stylesheet that lays the message out. The systems
with a dedicated stylesheet are listed in `SUPPORTED_SYSTEMS` in `src/scripts/portrait/systems.js`.

## Native socket queries

After readiness, `api.socket` provides remote calls through Foundry's native query service. The built-in `getStatus` action is authorized for active callers, subject to Foundry's query permissions.

```js
const status = await api.socket.executeAsGM("getStatus", {}, { timeout: 5000 });
console.log(status);
```

The example requires an active GM. The positional compatibility interface is available through `api.socket.compat`.

## Hooks and integrations

See the [Hooks section of the development guide](../development.md#hooks) for the documented `ChatPortraitEnabled` and `ChatPortraitReplaceData` integration hooks and custom portrait data examples. Those examples are retained from earlier versions and should be checked against the installed version.

## Source and developer reference

- [Module lifecycle API](../../src/scripts/api.js)
- [Portrait settings API](../../src/scripts/portrait-api.js)
- [Native query handlers](../../src/scripts/socket/handlers.js)
- [Build and development commands](../../build/README.md)

Run `npm run types` to generate declarations and `npm run docs` to generate the developer reference from the source checkout.
