import { ChatPortrait } from "./chat-portrait.js";
import CONSTANTS from "./constants.js";
import { logger } from "../logger.js";

/**
 * Helper binding the portrait of a chat message to the token it represents.
 */
export class ChatLink {
  /**
   * Bind hover and double-click handlers on the portraits of a rendered message.
   * @param {HTMLElement} html The rendered chat message element.
   * @param {object} speakerInfo Speaker, author and message context.
   * @param {string} gameSystemId The active game system identifier.
   * @returns {void}
   */
  static prepareEvent(html, speakerInfo, gameSystemId) {
    const clickable = html.querySelectorAll(`.chat-portrait-message-portrait-${gameSystemId}`);
    if (!clickable.length) {
      // Ignored some system as strange behavior
      return;
    }
    const speaker = speakerInfo.message ? speakerInfo.message.speaker : speakerInfo;
    if (!(speaker.actor || speaker.token)) {
      return;
    }
    // Removed 4535992 just a bug i can avoid to manage
    const speakerName =
      clickable[0]?.textContent ?? speaker.alias ?? ChatLink.i18n(CONSTANTS.MODULE_ID + ".genericName");
    const speakerData = {
      idScene: speaker.scene,
      idActor: speaker.actor,
      idToken: speaker.token,
      name: speakerName,
    };
    if (!speakerData.idScene) {
      if (speakerInfo.author) {
        speakerData.idScene = speakerInfo.author.viewedScene;
      } else {
        speakerData.idScene = game.scenes?.current?.id;
      }
    }
    clickable.forEach((element) => {
      element.addEventListener("mouseenter", (event) => {
        ChatLink.hoverIn(event, speaker);
      });
      element.addEventListener("mouseleave", (event) => {
        ChatLink.hoverOut(event);
      });
      element.addEventListener("dblclick", () => ChatLink.panToToken(speakerData));
    });
  }
  /**
   * Bind hover and double-click handlers on the portrait images of a rendered message.
   * @param {HTMLElement} html The rendered chat message element.
   * @param {object} speakerInfo Speaker, author and message context.
   * @param {string} gameSystemId The active game system identifier.
   * @returns {void}
   */
  static prepareEventImage(html, speakerInfo, gameSystemId) {
    const clickable = html.querySelectorAll(`.chat-portrait-message-portrait-${gameSystemId}`);
    const speaker = speakerInfo.message ? speakerInfo.message.speaker : speakerInfo;
    if (!(speaker.actor || speaker.token)) {
      return;
    }
    // Removed 4535992 just a bug i can avoid to manage
    const speakerName =
      clickable[0]?.textContent ?? speaker.alias ?? ChatLink.i18n(CONSTANTS.MODULE_ID + ".genericName");
    const speakerData = {
      idScene: speaker.scene,
      idActor: speaker.actor,
      idToken: speaker.token,
      name: speakerName,
    };
    if (!speakerData.idScene) {
      if (speakerInfo.author) {
        speakerData.idScene = speakerInfo.author.viewedScene;
      } else {
        speakerData.idScene = game.scenes?.current?.id;
      }
    }
    clickable.forEach((element) => {
      element.addEventListener("mouseenter", (event) => {
        ChatLink.hoverIn(event, speaker);
      });
      element.addEventListener("mouseleave", (event) => {
        ChatLink.hoverOut(event);
      });
      element.addEventListener("dblclick", () => ChatLink.panToToken(speakerData));
    });
  }
  /**
   * Center the canvas on the token of a speaker, when it is visible to the current User.
   * @param {object} speakerData The scene, actor and token identifiers of the speaker.
   * @returns {void}
   */
  static panToToken(speakerData) {
    const user = game.user;
    const token = ChatLink.getToken(speakerData);
    if (!ChatLink.tokenExists(user, speakerData, token)) {
      return;
    }
    if (!ChatLink.permissionToSee(user, speakerData, token)) {
      return;
    }
    ChatLink.doPanToToken(token);
  }
  /**
   * Select or target the token of a speaker from a click event.
   * @param {Event} event The originating click event.
   * @param {object} speakerData The scene, actor and token identifiers of the speaker.
   * @returns {void}
   */
  static selectToken(event, speakerData) {
    const user = game.user;
    const token = ChatLink.getToken(speakerData);
    if (!ChatLink.tokenExists(user, speakerData, token)) return;
    if (!ChatLink.permissionToSee(user, speakerData, token)) return;
    ChatLink.doSelectToken(event, user, token);
  }
  /**
   * Resolve the canvas token of a speaker by token identifier or actor identifier.
   * @param {object} speakerData The scene, actor and token identifiers of the speaker.
   * @returns {object|undefined} The matching token placeable, when available.
   */
  static getToken(speakerData) {
    let token = canvas.tokens?.placeables.find((t) => t.id === speakerData.idToken);
    if (!token) token = canvas.tokens?.placeables.find((t) => t.actor?.id === speakerData.idActor);
    return token;
  }
  /**
   * Check that the token of a speaker exists and is visible, warning the User otherwise.
   * @param {object} user The current User.
   * @param {object} speakerData The scene, actor and token identifiers of the speaker.
   * @param {object} token The token placeable resolved for the speaker.
   * @returns {boolean} True when the token can be used.
   */
  static tokenExists(user, speakerData, token) {
    if (token && token.visible) {
      return true;
    }
    if (!ChatLink.isRightScene(user, speakerData)) {
      return false;
    }
    const message = user.isGM
      ? ChatLink.playerWarning(speakerData) + ` ${ChatLink.i18n(CONSTANTS.MODULE_ID + ".noTokenFound")}`
      : ChatLink.playerWarning(speakerData);
    ChatLink.warning(message);
    return false;
  }
  /**
   * Check that the current Scene is the one of the speaker, warning the User otherwise.
   * @param {object} user The current User.
   * @param {object} speakerData The scene, actor and token identifiers of the speaker.
   * @returns {boolean} True when the current Scene matches the speaker Scene.
   */
  static isRightScene(user, speakerData) {
    if (canvas.scene?.id === speakerData.idScene) {
      return true;
    }
    let sceneNote;
    if (!speakerData.idScene) {
      sceneNote = ` ${ChatLink.i18n(CONSTANTS.MODULE_ID + ".noSceneFound")}`;
    } else {
      const tokenScene = game.scenes?.find((s) => s.id === speakerData.idScene);
      sceneNote = ` ${ChatLink.i18nFormat(CONSTANTS.MODULE_ID + ".checkScene", {
        sceneName: tokenScene?.name,
      })}`;
    }
    const message = user.isGM ? ChatLink.playerWarning(speakerData) + sceneNote : ChatLink.playerWarning(speakerData);
    ChatLink.warning(message);
    return false;
  }
  /**
   * Check that the current User may see the token of a speaker.
   * @param {object} user The current User.
   * @param {object} speakerData The scene, actor and token identifiers of the speaker.
   * @param {object} token The token placeable resolved for the speaker.
   * @returns {boolean} True when the token is visible to the User.
   */
  static permissionToSee(user, speakerData, token) {
    if (user.isGM || token.visible) {
      return true;
    }
    ChatLink.warning(ChatLink.playerWarning(speakerData));
    return false;
  }
  /**
   * Check that the current User may control the token of a speaker.
   * @param {object} user The current User.
   * @param {object} token The token placeable resolved for the speaker.
   * @returns {boolean} True when the User is a GM or a player owner of the token.
   */
  static permissionToControl(user, token) {
    return user.isGM || token.actor?.hasPlayerOwner;
  }
  /**
   * Select or target a token according to the permission of the current User.
   * @param {Event} event The originating click event.
   * @param {object} user The current User.
   * @param {object} token The token placeable to act on.
   * @returns {void}
   */
  static doSelectToken(event, user, token) {
    const ctrlKey = event.ctrlKey;
    if (!ChatLink.permissionToControl(user, token)) {
      ChatLink.targetToken(token, ctrlKey);
      return;
    }
    const shiftKey = event.shiftKey;
    if (shiftKey) {
      ChatLink.targetToken(token, ctrlKey);
    } else {
      ChatLink.controlToken(token, ctrlKey);
    }
  }
  /**
   * Animate the canvas to the center of a token.
   * @param {object} token The token placeable to center on.
   * @returns {void}
   */
  static doPanToToken(token) {
    const scale = canvas.scene?._viewPosition.scale;
    canvas.animatePan({ x: token.x, y: token.y, scale: scale, duration: 500 });
    if (token && token.isVisible) {
      canvas.animatePan({ ...token.center, duration: 250 });
    }
  }
  /**
   * Control a token, releasing the other controlled tokens unless the control key is held.
   * @param {object} token The token placeable to control.
   * @param {boolean} ctrlKey Whether the control key is held.
   * @returns {void}
   */
  static controlToken(token, ctrlKey) {
    // v14 exposes the controlled state through the public "controlled" accessor and expects an options object.
    if (ctrlKey && token.controlled) {
      token.release();
      return;
    }
    token.control({ releaseOthers: !ctrlKey });
  }
  /**
   * Toggle the targeted state of a token.
   * @param {object} token The token placeable to target.
   * @param {boolean} ctrlKey Whether the control key is held.
   * @returns {void}
   */
  static targetToken(token, ctrlKey) {
    const releaseOthers = { releaseOthers: !ctrlKey };
    if (ctrlKey) {
      if (token.isTargeted) token.setTarget(false, releaseOthers);
      else token.setTarget(true, releaseOthers);
      return;
    }
    if (token.isTargeted && game.user?.targets.size !== 1) token.setTarget(true, releaseOthers);
    else if (token.isTargeted && game.user?.targets.size === 1) token.setTarget(false, releaseOthers);
    else token.setTarget(true, releaseOthers);
  }
  /**
   * Report a chat link warning through the module logger.
   * @param {string} message The warning message.
   * @returns {void}
   */
  static warning(message) {
    logger.warn(message);
    ui.notifications?.warn(`${CONSTANTS.MODULE_ID} | ${message}`);
  }
}
/**
 * Build the localized warning shown when a speaker token is not in sight.
 * @param {object} data The interpolation data providing the speaker name.
 * @returns {string} The localized warning message.
 */
ChatLink.playerWarning = (data) => ChatLink.i18nFormat(CONSTANTS.MODULE_ID + ".notInSight", data);
/**
 * Localize a translation key.
 * @param {string} toTranslate The translation key.
 * @returns {string} The localized string.
 */
ChatLink.i18n = (toTranslate) => game.i18n.localize(toTranslate);
/**
 * Localize a translation key with interpolation data.
 * @param {string} toTranslate The translation key.
 * @param {object} data The interpolation data.
 * @returns {string} The localized string.
 */
ChatLink.i18nFormat = (toTranslate, data) => game.i18n.format(toTranslate, data);
/**
 * Forward a mouse enter event to the token of a speaker, when it is visible.
 * @param {Event} event The originating mouse event.
 * @param {object} speaker The speaker data of the message.
 * @returns {void}
 */
ChatLink.hoverIn = (event, speaker) => {
  const token = ChatPortrait.getTokenFromSpeaker(speaker);
  const placeable = token?.object ?? null;
  if (!placeable?.visible) {
    return;
  }
  event.fromChat = true;
  placeable._onHoverIn(event);
  ChatLink.lastHoveredToken = placeable;
};
/**
 * Forward a mouse leave event to the last hovered token.
 * @param {Event} event The originating mouse event.
 * @returns {void}
 */
ChatLink.hoverOut = (event) => {
  const token = ChatLink.lastHoveredToken;
  if (token?.hover) {
    event.fromChat = true;
    token._onHoverOut(event);
    ChatLink.lastHoveredToken = null;
  }
};
