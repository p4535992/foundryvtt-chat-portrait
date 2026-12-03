/**
 * Render the client diagnostics window.
 * @module
 */

/** @import { SettingsContext, SettingsApplicationConstructor } from "../types.js" */

import { getModuleVersion, MODULE_ID, MODULE_PATH, MODULE_TITLE, translationKey } from "../constants.js";
import { reportError } from "../logger.js";
import { getDebugEnabled, getIssueTrackerUrl, setDebugEnabled } from "../settings.js";

/** @type {{ApplicationV2: SettingsApplicationConstructor, HandlebarsApplicationMixin: (base: SettingsApplicationConstructor) => SettingsApplicationConstructor}} */
const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;

/**
 * Render and update the per-client debug setting.
 */
export class ModuleSettingsApplication extends HandlebarsApplicationMixin(ApplicationV2) {
  static DEFAULT_OPTIONS = {
    id: `${MODULE_ID}-settings`,
    classes: [MODULE_ID],
    tag: "section",
    position: { width: 460, height: "auto" },
    window: { title: MODULE_TITLE, icon: "fa-solid fa-gears", resizable: false },
    actions: {
      /** Handle the debug toggle button in the rendered form. */
      toggleDebug: ModuleSettingsApplication.toggleDebug,
    },
  };

  static PARTS = {
    content: { template: `${MODULE_PATH}/templates/module-settings.hbs` },
  };

  /**
   * Prepare the version, labels and debug state for the settings template.
   * @param {Record<string, unknown>} options
   * @returns {Promise<SettingsContext>}
   */
  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    const enabled = getDebugEnabled();
    return {
      ...context,
      moduleTitle: MODULE_TITLE,
      version: getModuleVersion(),
      icon: `${MODULE_PATH}/assets/module-icon.svg`,
      enabled,
      issueTrackerUrl: getIssueTrackerUrl(),
      labels: {
        title: translationKey("Application.Title"),
        description: translationKey("Application.Description"),
        setting: translationKey("Application.DebugLabel"),
        status: translationKey(enabled ? "Application.Enabled" : "Application.Disabled"),
        toggle: translationKey(enabled ? "Application.DisableDebug" : "Application.EnableDebug"),
        reportIssue: translationKey("Settings.ReportIssue"),
        note: translationKey("Application.Note"),
      },
    };
  }

  /**
   * Toggle debug logging and refresh the settings window.
   * @param {Event} event
   * @param {HTMLButtonElement} target
   * @returns {Promise<void>}
   */
  static async toggleDebug(event, target) {
    event.preventDefault();
    target.disabled = true;
    try {
      await setDebugEnabled(!getDebugEnabled());
      await this.render({ force: false });
    } catch (error) {
      reportError("Updating debug logging", error);
    } finally {
      target.disabled = false;
    }
  }
}
