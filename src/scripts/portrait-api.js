/**
 * Expose system mappings used by existing Chat Portrait macros.
 * @module
 */

import { MODULE_ID } from "./constants.js";
import Logger from "./portrait/lib/Logger.js";
import { SYSTEMS } from "./portrait/systems.js";
/** Chat Portrait settings and system integrations exposed to macros. */
export class PortraitApi {
  /** Read the saved damage types mapping or its system default.
   * @returns {Array<{name: string, icon: string}> | string | undefined}
   */
  get imageReplacerDamageType() {
    let arr = game.settings.get(MODULE_ID, "imageReplacerDamageType") || [];
    if (arr.length <= 0) {
      arr = SYSTEMS.DATA?.imageReplacerDamageType;
    }
    return arr;
  }
  /** Save the damage types mapping supplied by a macro.
   * @param {string} inAttribute - Serialized mapping.
   * @returns {Promise<unknown>}
   */
  async setImageReplacerDamageType(inAttribute) {
    if (typeof inAttribute !== "string") {
      throw Logger.error("setImageReplacerDamageType | inAttribute must be of type string");
    }
    await game.settings.set(MODULE_ID, "preconfiguredSystem", true);
    return game.settings.set(MODULE_ID, "imageReplacerDamageType", inAttribute);
  }
  /** Read the saved weapon properties mapping or its system default.
   * @returns {Array<{name: string, icon: string}> | string | undefined}
   */
  get imageReplacerWeaponProperties() {
    let arr = game.settings.get(MODULE_ID, "imageReplacerWeaponProperties") || [];
    if (arr.length <= 0) {
      arr = SYSTEMS.DATA?.imageReplacerWeaponProperties;
    }
    return arr;
  }
  /** Save the weapon properties mapping supplied by a macro.
   * @param {string} inAttribute - Serialized mapping.
   * @returns {Promise<unknown>}
   */
  async setImageReplacerWeaponProperties(inAttribute) {
    if (typeof inAttribute !== "string") {
      throw Logger.error("setImageReplacerWeaponProperties | inAttribute must be of type string");
    }
    await game.settings.set(MODULE_ID, "preconfiguredSystem", true);
    return game.settings.set(MODULE_ID, "imageReplacerWeaponProperties", inAttribute);
  }
  /** Read the saved system icons mapping or its system default.
   * @returns {Array<{name: string, icon: string}> | string | undefined}
   */
  get imageReplacerIconizer() {
    let arr = game.settings.get(MODULE_ID, "imageReplacerIconizer") || [];
    if (arr.length <= 0) {
      arr = SYSTEMS.DATA?.imageReplacerIconizer;
    }
    return arr;
  }
  /** Save the system icons mapping supplied by a macro.
   * @param {string} inAttribute - Serialized mapping.
   * @returns {Promise<unknown>}
   */
  async setImageReplacerIconizer(inAttribute) {
    if (typeof inAttribute !== "string") {
      throw Logger.error("setImageReplacerIconizer | inAttribute must be of type string");
    }
    await game.settings.set(MODULE_ID, "preconfiguredSystem", true);
    return game.settings.set(MODULE_ID, "imageReplacerIconizer", inAttribute);
  }
  /** Return the supported game system ID or the generic fallback. */
  retrieveSystemId() {
    const sys = SYSTEMS.DATA?.SYSTEM_ID;
    if (sys && game.system.id === sys) {
      return sys;
    } else {
      return "generic";
    }
  }
}
