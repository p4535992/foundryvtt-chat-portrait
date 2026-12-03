/**
 * Compile-only example of an integration consuming the generated declarations.
 * @module
 */

/** @import { ModuleApi } from "../../.generated/types/src/scripts/api.js" */

/** Read diagnostics and dispatch a native query once the module is ready.
 * @param {ModuleApi} api - The registered module API.
 */
export async function checkConsumer(api) {
  const ready = await api.whenReady;
  /** @type {boolean} */
  const active = ready.getStatus().socketActive;
  const status = await ready.socket.executeAsGM("getStatus");
  /** @type {string} */
  const version = status.version;
  await ready.socket.compat.executeForUsers("getStatus", ["user-id"]);
  // @ts-expect-error Native recipients have string IDs.
  await ready.socket.executeAsUser("getStatus", 17);
  // @ts-expect-error Native payloads must be JSON objects or arrays.
  await ready.socket.executeAsGM("getStatus", true);
  return { active, version };
}
