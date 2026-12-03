/**
 * Register namespaced template helpers.
 * @module
 */

import { MODULE_ID } from "./constants.js";

/**
 * Own the module-scoped Handlebars helpers.
 */
export class HandlebarsHelpers {
  /** Template helper implementations indexed by their unqualified names. @type {Record<string, (...args: unknown[]) => unknown>} */
  static helpers = {};

  /**
   * Register template helpers using namespaced keys.
   * @returns {void}
   */
  static register() {
    const helpers = Object.entries(this.helpers);
    if (!helpers.length) return;

    const scoped = Object.fromEntries(
      helpers.map(([name, helper]) => {
        const key = `${MODULE_ID}-${name}`;
        const existing = Handlebars.helpers[key];
        if (existing && existing !== helper) throw new Error(`Handlebars helper already registered: ${key}`);
        return [key, helper];
      }),
    );
    Handlebars.registerHelper(scoped);
  }
}
