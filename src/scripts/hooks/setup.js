/**
 * Install wrappers and initialize client diagnostics.
 * @module
 */

import { setupHooks } from "../portrait/main.js";
import { initializeSettings } from "../settings.js";
import { registerConfiguredWrappers } from "../wrappers.js";

/**
 * Register configured wrappers and initialize client diagnostics.
 * @returns {Promise<void>}
 */
export function onSetup() {
  initializeSettings();
  registerConfiguredWrappers();
  setupHooks();
}
