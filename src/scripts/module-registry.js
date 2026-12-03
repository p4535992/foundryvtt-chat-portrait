/**
 * Attach runtime services while preserving the original manifest data.
 * @module
 */

/** @import { ModuleRecord } from "./types.js" */

import { MODULE_ID } from "./constants.js";

/**
 * Resolve the installed module record from Foundry's registry.
 * @returns {ModuleRecord}
 */
function getModule() {
  const module = globalThis.game?.modules?.get(MODULE_ID);
  if (!module) throw new Error(`Foundry did not register the ${MODULE_ID} module.`);
  return module;
}

/**
 * Expose the API on the installed module record.
 * @param {typeof import("./api.js").moduleApi} api
 * @returns {ModuleRecord}
 */
export function registerModuleApi(api) {
  const module = getModule();
  module.api = api;
  return module;
}

/**
 * Expose the runtime socket while preserving the serialized boolean flag. Return the restoration callback.
 * @param {typeof import("./socket/module-socket.js").moduleSocket} socket
 * @returns {() => void}
 */
export function registerModuleSocket(socket) {
  const module = getModule();
  if (!socket?.active) throw new Error("The module socket must be active before it is exposed.");
  const descriptor = Object.getOwnPropertyDescriptor(module, "socket");
  if (descriptor && "value" in descriptor && descriptor.value === socket) return () => {};
  if (!descriptor || !("value" in descriptor) || !descriptor.writable || typeof descriptor.value !== "boolean") {
    throw new Error("Foundry's module socket field cannot safely expose the runtime service on this build.");
  }
  if (typeof module.toObject !== "function" || typeof module.toJSON !== "function") {
    throw new Error("Foundry's module manifest serialization is unavailable.");
  }
  const flag = module.toObject(true).socket;
  if (typeof flag !== "boolean" || module.toJSON().socket !== flag) {
    throw new Error("The module manifest must preserve its boolean socket flag.");
  }

  /**
   * Restore the manifest descriptor if this module still owns the alias.
   * @returns {void}
   */
  const restore = () => {
    const current = Object.getOwnPropertyDescriptor(module, "socket");
    if (
      current &&
      "value" in current &&
      current.value === socket &&
      current.writable === descriptor.writable &&
      current.enumerable === descriptor.enumerable &&
      current.configurable === descriptor.configurable
    )
      Object.defineProperty(module, "socket", descriptor);
  };
  Object.defineProperty(module, "socket", { ...descriptor, value: socket });
  try {
    if (module.toObject(true).socket !== flag || module.toJSON().socket !== flag) {
      throw new Error("The runtime socket service must not change the serialized module manifest.");
    }
  } catch (error) {
    restore();
    throw error;
  }
  return restore;
}
