/**
 * Control diagnostic output and report lifecycle failures.
 * @module
 */

import { MODULE_ID, translationKey } from "./constants.js";

let debugEnabled = false;

/**
 * Enable or disable debug output for this client.
 * @param {{debug?: boolean}} [options]
 * @returns {void}
 */
export function configureLogging({ debug = false } = {}) {
  debugEnabled = Boolean(debug);
}

/** Namespaced console methods for the client and module lifecycle. */
export const logger = Object.freeze({
  /**
   * Write to the module's namespaced log channel.
   * @param {unknown[]} values
   * @returns {void}
   */
  debug(...values) {
    if (debugEnabled) console.debug(`${MODULE_ID} |`, ...values);
  },
  /**
   * Write to the module's namespaced log channel.
   * @param {unknown[]} values
   * @returns {void}
   */
  info(...values) {
    console.info(`${MODULE_ID} |`, ...values);
  },
  /**
   * Write to the module's namespaced log channel.
   * @param {unknown[]} values
   * @returns {void}
   */
  warn(...values) {
    console.warn(`${MODULE_ID} |`, ...values);
  },
  /**
   * Write to the module's namespaced log channel.
   * @param {unknown[]} values
   * @returns {void}
   */
  error(...values) {
    console.error(`${MODULE_ID} |`, ...values);
  },
});

/**
 * Report an operation failure and optionally notify the GM.
 * @param {string} operation
 * @param {unknown} error
 * @param {{notify?: boolean}} [options]
 * @returns {void}
 */
export function reportError(operation, error, { notify = true } = {}) {
  logger.error(operation, error);
  if (!notify) return;

  let message = `${MODULE_ID}: ${operation} failed. See the console for details.`;
  try {
    const key = translationKey("Errors.Operation");
    const localized = globalThis.game?.i18n?.format?.(key, { operation });
    if (typeof localized === "string" && localized !== key) message = localized;
  } catch (localizationError) {
    logger.debug("Could not localize the error notification.", localizationError);
  }

  try {
    globalThis.ui?.notifications?.error?.(message);
  } catch (notificationError) {
    // Error reporting must not hide the original failure during early startup.
    logger.warn("Could not display the error notification.", notificationError);
  }
}
