/**
 * Match the icons configured by the image replacer against the text of a chat message.
 *
 * The mappings are normalized once per language and reused, so a message render never
 * localizes the same key twice. Matching is word based and prefers the longest match,
 * which keeps a generic entry ("Forza") from shadowing a specific one ("Forza Bruta").
 * @module
 */

import { ImageReplacerData } from "./chat-portrait-models.js";
import CONSTANTS from "./constants.js";
import { i18n } from "./lib/i18n.js";

/**
 * Words removed from both the message text and the localized entry names before comparing.
 * The English keys stay in the list so a partially translated language keeps working.
 */
const NOISE_KEYS = [
  `${CONSTANTS.MODULE_ID}.labels.check`,
  `${CONSTANTS.MODULE_ID}.labels.ability`,
  `${CONSTANTS.MODULE_ID}.labels.skill`,
  `${CONSTANTS.MODULE_ID}.labels.checkEN`,
  `${CONSTANTS.MODULE_ID}.labels.abilityEN`,
  `${CONSTANTS.MODULE_ID}.labels.skillEN`,
];

/** Upper bound of icons rendered after a single message entry. */
const MAX_ICONS = 8;

/** Normalized mapping indexes, cached per configured array. */
const indexCache = new WeakMap();

/** Normalized noise words, cached per language. */
const noiseCache = { lang: null, words: [] };

/** Image replacer matching engine. */
export class ImageReplacer {
  /**
   * Resolve every icon of a message entry.
   * @param {{iconizer?: unknown, damageType?: unknown, weaponProperties?: unknown, name?: string, content?: string, includeDamageType?: boolean, includeWeaponProperties?: boolean}} [options]
   * @returns {ImageReplacerData} The resolved icons.
   */
  static resolve({
    iconizer,
    damageType,
    weaponProperties,
    name = "",
    content = "",
    includeDamageType = true,
    includeWeaponProperties = true,
  } = {}) {
    const data = new ImageReplacerData();
    const preparedName = ImageReplacer.prepare(name);
    const preparedContent = ImageReplacer.prepare(content);
    data.iconMainReplacer = ImageReplacer.findIcon(iconizer, preparedName);
    if (includeDamageType) {
      data.iconsDamageType = ImageReplacer.findIcons(damageType, preparedContent);
    }
    if (includeWeaponProperties) {
      data.iconsWeaponProperties = ImageReplacer.findIcons(weaponProperties, preparedContent);
    }
    return data;
  }

  /**
   * Normalize a text so both sides of the comparison use the same words.
   * @param {unknown} text
   * @returns {string} The padded, lower case, accent free text without noise words.
   */
  static prepare(text) {
    const words = ImageReplacer.stripNoise(ImageReplacer.normalize(text));
    return words ? ` ${words} ` : "";
  }

  /**
   * Return the icon of the most specific matching entry.
   * @param {unknown} entries The configured entries.
   * @param {string} preparedText The text returned by {@link ImageReplacer.prepare}.
   * @returns {string} The icon path, or an empty string when nothing matches.
   */
  static findIcon(entries, preparedText) {
    if (!preparedText) return "";
    let icon = "";
    let length = 0;
    for (const item of ImageReplacer.index(entries)) {
      if (item.needle.length <= length) continue;
      if (!preparedText.includes(` ${item.needle} `)) continue;
      icon = item.icon;
      length = item.needle.length;
    }
    return icon;
  }

  /**
   * Return the icons of every matching entry, in the order they appear in the text.
   * @param {unknown} entries The configured entries.
   * @param {string} preparedText The text returned by {@link ImageReplacer.prepare}.
   * @returns {string[]} The icon paths, without duplicates.
   */
  static findIcons(entries, preparedText) {
    if (!preparedText) return [];
    const matches = [];
    for (const item of ImageReplacer.index(entries)) {
      const position = preparedText.indexOf(` ${item.needle} `);
      if (position < 0) continue;
      matches.push({ icon: item.icon, position, length: item.needle.length });
    }
    matches.sort((left, right) => left.position - right.position || right.length - left.length);
    const icons = [];
    for (const match of matches) {
      if (icons.includes(match.icon)) continue;
      icons.push(match.icon);
      if (icons.length >= MAX_ICONS) break;
    }
    return icons;
  }

  /**
   * Build, or reuse, the normalized index of a mapping.
   * @param {unknown} entries The configured entries, either an array or a serialized array.
   * @returns {{icon: string, needle: string}[]} The usable entries.
   */
  static index(entries) {
    const list = ImageReplacer.toArray(entries);
    if (!list.length) return [];
    const lang = globalThis.game?.i18n?.lang ?? "";
    const cached = indexCache.get(list);
    if (cached && cached.lang === lang) return cached.items;
    const items = [];
    const needles = new Set();
    for (const entry of list) {
      const icon = typeof entry?.icon === "string" ? entry.icon.trim() : "";
      const name = typeof entry?.name === "string" ? entry.name : "";
      if (!icon || !name) continue;
      const needle = ImageReplacer.stripNoise(ImageReplacer.normalize(i18n(name)));
      if (!needle || needles.has(needle)) continue;
      needles.add(needle);
      items.push({ icon, needle });
    }
    indexCache.set(list, { lang, items });
    return items;
  }

  /**
   * Read a mapping that a macro may have saved as a serialized array.
   * @param {unknown} entries
   * @returns {object[]} The configured entries.
   */
  static toArray(entries) {
    if (Array.isArray(entries)) return entries;
    if (typeof entries !== "string" || !entries.trim()) return [];
    try {
      const parsed = JSON.parse(entries);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  /**
   * Lower case a text, drop the accents and keep only letters and digits as words.
   * @param {unknown} text
   * @returns {string} The normalized text.
   */
  static normalize(text) {
    return String(text ?? "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, " ")
      .trim();
  }

  /**
   * Remove the localized words that only describe the kind of check.
   * @param {string} normalized The normalized text.
   * @returns {string} The text without noise words.
   */
  static stripNoise(normalized) {
    if (!normalized) return "";
    const noise = ImageReplacer.noiseWords();
    if (!noise.length) return normalized;
    return normalized
      .split(" ")
      .filter((word) => !noise.includes(word))
      .join(" ");
  }

  /**
   * Return the localized noise words of the current language.
   * @returns {string[]} The normalized noise words.
   */
  static noiseWords() {
    const lang = globalThis.game?.i18n?.lang ?? "";
    if (noiseCache.lang === lang) return noiseCache.words;
    const words = [];
    for (const key of NOISE_KEYS) {
      const word = ImageReplacer.normalize(i18n(key));
      if (word && !words.includes(word)) words.push(word);
    }
    noiseCache.lang = lang;
    noiseCache.words = words;
    return words;
  }
}
