import CONSTANTS from "../constants.js";

/**
 * Resolve a Token document from its UUID.
 * @param {string} documentUuid The UUID of the token or of its parent document.
 * @returns {Promise<object|undefined>} The Token document, when available.
 */
export async function getToken(documentUuid) {
  const document = await foundry.utils.fromUuid(documentUuid);
  //
  return document?.token ?? document;
}
/**
 * List the tokens owned by the current User, preferring the controlled ones for a GM.
 * @param {boolean} priorityToControlledIfGM Whether controlled tokens take precedence.
 * @returns {object[]|undefined} The list of token placeables.
 */
export function getOwnedTokens(priorityToControlledIfGM) {
  const gm = game.user?.isGM;
  if (gm) {
    if (priorityToControlledIfGM) {
      const arr = canvas.tokens?.controlled;
      if (arr && arr.length > 0) {
        return arr;
      } else {
        return canvas.tokens?.placeables;
      }
    } else {
      return canvas.tokens?.placeables;
    }
  }
  if (priorityToControlledIfGM) {
    const arr = canvas.tokens?.controlled;
    if (arr && arr.length > 0) {
      return arr;
    }
  }
  let ownedTokens = canvas.tokens?.placeables.filter((token) => token.isOwner && (!token.document.hidden || gm));
  if (ownedTokens.length === 0 || !canvas.tokens?.controlled[0]) {
    ownedTokens = canvas.tokens?.placeables.filter(
      (token) => (token.observer || token.isOwner) && (!token.document.hidden || gm),
    );
  }
  return ownedTokens;
}
/**
 * Whether a value looks like a document UUID.
 * @param {*} inId The value to inspect.
 * @returns {boolean|number} True when the value is a UUID-shaped string.
 */
export function is_UUID(inId) {
  return typeof inId === "string" && (inId.match(/\./g) || []).length && !inId.endsWith(".");
}
/**
 * Read the UUID of a document or of the document owning the target.
 * @param {*} target The document, or an object exposing a document.
 * @returns {string|boolean} The UUID, or false when unavailable.
 */
export function getUuid(target) {
  // If it's an actor, get its TokenDocument
  // If it's a token, get its Document
  // If it's a TokenDocument, just use it
  // Otherwise fail
  const document = getDocument(target);
  return document?.uuid ?? false;
}
/**
 * Read the document of a target, or the target itself when it is already a document.
 * @param {*} target The document, or an object exposing a document.
 * @returns {object|undefined} The document, when available.
 */
export function getDocument(target) {
  if (target instanceof foundry.abstract.Document) return target;
  return target?.document;
}
/**
 * Whether a value is a finite number.
 * @param {*} inNumber The value to inspect.
 * @returns {boolean} True when the value is a finite number.
 */
export function is_real_number(inNumber) {
  return !isNaN(inNumber) && typeof inNumber === "number" && isFinite(inNumber);
}
/**
 * Whether at least one GM is connected.
 * @returns {boolean} True when an active GM exists.
 */
export function isGMConnected() {
  return !!Array.from(game.users).find((user) => user.isGM && user.active);
}
/**
 * Whether a GM is connected and the socket library feature is enabled.
 * @returns {boolean} True when the socket library can be used with a connected GM.
 */
export function isGMConnectedAndSocketLibEnable() {
  if (!isGMConnected()) {
    return false;
  }
  // The opt-out setting is optional: treat an unregistered setting as enabled.
  const settingId = `${CONSTANTS.MODULE_ID}.doNotUseSocketLibFeature`;
  return !(game.settings.settings.has(settingId) && game.settings.get(CONSTANTS.MODULE_ID, "doNotUseSocketLibFeature"));
}
/**
 * Wait for the given amount of milliseconds.
 * @param {number} ms The delay in milliseconds.
 * @returns {Promise<void>} A promise resolved after the delay.
 */
export function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
/**
 * Whether a User is an active GM.
 * @param {object} user The User to inspect.
 * @returns {boolean} True when the User is a GM and is connected.
 */
export function isActiveGM(user) {
  return user.active && user.isGM;
}
/**
 * List the active GMs.
 * @returns {object[]|undefined} The list of connected GM users.
 */
export function getActiveGMs() {
  return game.users?.filter(isActiveGM);
}
/**
 * Whether the current User is the GM responsible for the socket library operations.
 * @returns {boolean} True when the current User is the first active GM.
 */
export function isResponsibleGM() {
  if (!game.user?.isGM) return false;
  return !getActiveGMs()?.some((other) => other.id < game.user?.id);
}

// =========================================================================================
/**
 * Localize a string and reduce it to its lowercase alphanumeric characters.
 * @param {string} stringToCleanUp The string to normalize.
 * @returns {string} The normalized string.
 */
export function cleanUpString(stringToCleanUp) {
  // regex expression to match all non-alphanumeric characters in string
  const regex = /[^A-Za-z0-9]/g;
  if (stringToCleanUp) {
    return game.i18n.localize(stringToCleanUp).replace(regex, "").toLowerCase();
  } else {
    return stringToCleanUp;
  }
}
/**
 * Compare two strings after normalization, optionally allowing a prefix match.
 * @param {string} stringToCheck1 The first string.
 * @param {string} stringToCheck2 The second string.
 * @param {boolean} [startsWith] Whether a prefix match is accepted.
 * @returns {boolean} True when the strings match.
 */
export function isStringEquals(stringToCheck1, stringToCheck2, startsWith = false) {
  if (stringToCheck1 && stringToCheck2) {
    const s1 = cleanUpString(stringToCheck1) ?? "";
    const s2 = cleanUpString(stringToCheck2) ?? "";
    if (startsWith) {
      return s1.startsWith(s2) || s2.startsWith(s1);
    } else {
      return s1 === s2;
    }
  } else {
    return stringToCheck1 === stringToCheck2;
  }
}
/**
 * The duplicate function of foundry keep converting my stirng value to "0"
 * i don't know why this methos is a brute force solution for avoid that problem
 */
export function duplicateExtended(obj) {
  try {
    //
    if (structuredClone) {
      //
      return structuredClone(obj);
    } else {
      // Shallow copy
      // const newObject = jQuery.extend({}, oldObject);
      // Deep copy
      // const newObject = jQuery.extend(true, {}, oldObject);
      return foundry.utils.deepClone(obj);
    }
  } catch {
    return foundry.utils.deepClone(obj);
  }
}
// =========================================================================================
/**
 *
 * @param obj Little helper for loop enum element on typescript
 * @see https://www.petermorlion.com/iterating-a-typescript-enum/
 * @returns
 */
export function enumKeys(obj) {
  return Object.keys(obj).filter((k) => Number.isNaN(+k));
}
/**
 * @see https://stackoverflow.com/questions/7146217/merge-2-arrays-of-objects
 * @param target
 * @param source
 * @param prop
 */
export function mergeByProperty(target, source, prop) {
  for (const sourceElement of source) {
    const targetElement = target.find((targetElement) => {
      return sourceElement[prop] === targetElement[prop];
    });
    targetElement ? Object.assign(targetElement, sourceElement) : target.push(sourceElement);
  }
  return target;
}
/**
 * Returns the first selected token
 */
export function getFirstPlayerTokenSelected() {
  // Get first token ownted by the player
  const selectedTokens = canvas.tokens?.controlled;
  if (selectedTokens.length > 1) {
    //iteractionFailNotification(i18n("foundryvtt-arms-reach.warningNoSelectMoreThanOneToken"));
    return null;
  }
  if (!selectedTokens || selectedTokens.length === 0) {
    //if(game.user.character.token){
    //  //
    //  return game.user.character.token;
    //}else{
    return null;
    //}
  }
  return selectedTokens[0];
}
/**
 * Returns a list of selected (or owned, if no token is selected)
 * note: ex getSelectedOrOwnedToken
 */
export function getFirstPlayerToken() {
  // Get controlled token
  let token;
  const controlled = canvas.tokens?.controlled;
  // Do nothing if multiple tokens are selected
  if (controlled.length && controlled.length > 1) {
    //iteractionFailNotification(i18n("foundryvtt-arms-reach.warningNoSelectMoreThanOneToken"));
    return null;
  }
  // If exactly one token is selected, take that
  token = controlled[0];
  if (!token) {
    if (!controlled.length || controlled.length === 0) {
      // If no token is selected use the token of the users character
      token = canvas.tokens?.placeables.find((token) => token.document.actorId === game.user?.character?.id);
    }
    // If no token is selected use the first owned token of the users character you found
    if (!token) {
      token = canvas.tokens?.ownedTokens[0];
    }
  }
  return token;
}
// =============================
// Module specific function
// =============================
