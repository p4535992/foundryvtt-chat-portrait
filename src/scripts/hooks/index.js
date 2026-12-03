/**
 * Bind module lifecycle stages to Foundry hooks.
 * @module
 */

import { failModuleInitialization, moduleApi } from "../api.js";
import { logger, reportError } from "../logger.js";
import { onInit } from "./init.js";
import { onSetup } from "./setup.js";
import { onReady } from "./ready.js";

let registered = false;

/**
 * Run one lifecycle stage and capture its startup failures.
 * @param {string} name
 * @param {() => void | Promise<void>} handler
 * @returns {Promise<void>}
 */
async function runStage(name, handler) {
  if (moduleApi.status === "failed") return;
  try {
    await handler();
    logger.debug(`Lifecycle stage completed: ${name}`);
  } catch (error) {
    failModuleInitialization(error);
    reportError(`Initialization (${name})`, error);
  }
}

/**
 * Bind initialization, setup and ready callbacks once.
 * @returns {void}
 */
export function registerHooks() {
  if (registered) return;
  registered = true;

  Hooks.once("init", () => runStage("init", onInit));
  Hooks.once("setup", () => runStage("setup", onSetup));
  Hooks.once("ready", () => runStage("ready", onReady));
}
