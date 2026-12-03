/**
 * Manage client diagnostics and configuration.
 * @module
 */

import { MODULE_ID, translationKey } from "./constants.js";
import { configureLogging } from "./logger.js";

/** Module-scoped settings keys for diagnostics. */
export const SETTING_KEYS = Object.freeze({
  debug: "clientDebug",
});

/**
 * Read the issue tracker from the installed module's manifest.
 * @returns {string | null}
 */
export function getIssueTrackerUrl() {
  const url = URL.parse(game.modules.get(MODULE_ID)?.bugs ?? "");
  return url?.protocol === "https:" || url?.protocol === "http:" ? url.href : null;
}

/**
 * Add a read-only link beside this module's registered settings.
 * @param {unknown} _app
 * @param {HTMLElement} element
 * @returns {void}
 */
function addIssueTrackerLink(_app, element) {
  const settings =
    element.querySelector(`[name="${MODULE_ID}.${SETTING_KEYS.debug}"]`)?.closest(".form-group")?.parentElement ??
    element.querySelector(`.tab[data-tab="${MODULE_ID}"]`);
  if (!settings || settings.querySelector(`[id="${MODULE_ID}-issue-tracker"]`)) return;

  const href = getIssueTrackerUrl();
  if (!href) return;

  const link = document.createElement("a");
  link.href = href;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.textContent = game.i18n.localize(translationKey("Settings.ReportIssue"));

  const row = document.createElement("div");
  row.id = `${MODULE_ID}-issue-tracker`;
  row.className = "form-group";
  row.append(link);
  settings.append(row);
}

/**
 * Register the client debug setting and the issue tracker link.
 * @returns {void}
 */
export function registerSettings() {
  game.settings.register(MODULE_ID, SETTING_KEYS.debug, {
    name: translationKey("Settings.Debug.Name"),
    hint: translationKey("Settings.Debug.Hint"),
    scope: "client",
    config: true,
    type: Boolean,
    default: false,
    /**
     * Update the client logger after a settings change.
     * @param {boolean} debug
     * @returns {void}
     */
    onChange: (debug) => configureLogging({ debug }),
  });
  Hooks.on("renderSettingsConfig", addIssueTrackerLink);
}

/**
 * Apply the saved logging preference during setup.
 * @returns {void}
 */
export function initializeSettings() {
  // Stored settings become readable during setup, after registration in init.
  configureLogging({ debug: game.settings.get(MODULE_ID, SETTING_KEYS.debug) });
}

/**
 * Read this client's debug setting.
 * @returns {boolean}
 */
export function getDebugEnabled() {
  return game.settings.get(MODULE_ID, SETTING_KEYS.debug);
}

/**
 * Persist the client's debug preference.
 * @param {boolean} enabled
 * @returns {Promise<boolean>}
 */
export async function setDebugEnabled(enabled) {
  if (typeof enabled !== "boolean") throw new TypeError("The debug setting must be a boolean.");
  return game.settings.set(MODULE_ID, SETTING_KEYS.debug, enabled);
}
