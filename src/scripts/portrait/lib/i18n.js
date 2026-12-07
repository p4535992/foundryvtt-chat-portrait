/**
 * Localization helpers shared by the legacy portrait renderer.
 * @module
 */

/**
 * Localize a translation key.
 * @param {string} key The translation key.
 * @returns {string} The trimmed localized string.
 */
export function i18n(key) {
  return game.i18n.localize(key)?.trim();
}

/**
 * Localize a translation key with interpolation data.
 * @param {string} key The translation key.
 * @param {object} [data] The interpolation data.
 * @returns {string} The trimmed localized string.
 */
export function i18nFormat(key, data = {}) {
  return game.i18n.format(key, data)?.trim();
}
