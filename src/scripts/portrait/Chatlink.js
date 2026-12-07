import { ChatPortrait } from "./ChatPortrait.js";
import CONSTANTS from "./constants.js";
import { logger } from "../logger.js";

/**
 * Helper binding the portrait of a chat message to the token it represents.
 */
export class ChatLink {
  /**
   * Initialize the chat link helper from the current module settings.
   * @returns {void}
   */
  static init() {
    ChatLink.updateSettings();
  }
  /**
   * Refresh the cached tooltip setting.
   * @returns {void}
   */
  static updateSettings() {
    // The tooltip setting is optional: fall back to the enabled default when it is not registered.
    const settingId = `${CONSTANTS.MODULE_ID}.hoverTooltip`;
    ChatLink.showTooltip = game.settings.settings.has(settingId)
      ? game.settings.get(CONSTANTS.MODULE_ID, "hoverTooltip")
      : true;
  }
  /**
   * Bind hover and double-click handlers on the portraits of a rendered message.
   * @param {object} _message The ChatMessage document, currently unused.
   * @param {HTMLElement} html The rendered chat message element.
   * @param {object} speakerInfo Speaker, author and message context.
   * @param {string} gameSystemId The active game system identifier.
   * @returns {void}
   */
  static prepareEvent(_message, html, speakerInfo, gameSystemId) {
    // let clickable = html.querySelector('.chat-card'); // message-sender
    // if(!clickable){
    //     clickable = html.querySelector('.message-sender');
    // }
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
    //ChatLink.formatLink(clickable);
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
    // function clicks(e, speakerData) {
    //     ChatLink.clickCount++;
    //     if (ChatLink.clickCount == 1) {
    //         ChatLink.clickTimer = setTimeout(() => {
    //             ChatLink.clickCount = 0;
    //             ChatLink.selectToken(e, speakerData);
    //         }, ChatLink.clickTimeout);
    //     } else {
    //         ChatLink.clickCount = 0;
    //         clearTimeout(ChatLink.clickTimer);
    //         ChatLink.panToToken(speakerData);
    //     }
    // }
    // clickable.on('click', (e) => {
    //     clicks(e, speakerData)
    // }).on('dblclick', (e) => {
    //     e.preventDefault();
    // });
  }
  /**
   * Bind hover and double-click handlers on the portrait images of a rendered message.
   * @param {object} _message The ChatMessage document, currently unused.
   * @param {HTMLElement} html The rendered chat message element.
   * @param {object} speakerInfo Speaker, author and message context.
   * @param {string} gameSystemId The active game system identifier.
   * @returns {void}
   */
  static prepareEventImage(_message, html, speakerInfo, gameSystemId) {
    const clickable = html.querySelectorAll(`.chat-portrait-message-portrait-${gameSystemId}`);
    const speaker = speakerInfo.message ? speakerInfo.message.speaker : speakerInfo;
    if (!(speaker.actor || speaker.token)) {
      return;
    }
    // Removed 4535992 just a bug i can avoid to manage
    //ChatLink.formatLink(clickable);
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
    // function clicks(e, speakerData) {
    //     ChatLink.clickCount++;
    //     if (ChatLink.clickCount == 1) {
    //         ChatLink.clickTimer = setTimeout(() => {
    //             ChatLink.clickCount = 0;
    //             ChatLink.selectToken(e, speakerData);
    //         }, ChatLink.clickTimeout);
    //     } else {
    //         ChatLink.clickCount = 0;
    //         clearTimeout(ChatLink.clickTimer);
    //         ChatLink.panToToken(speakerData);
    //     }
    // }
    // clickable.on('click', (e) => {
    //     clicks(e, speakerData)
    // }).on('dblclick', (e) => {
    //     e.preventDefault();
    // });
  }
  // If it's reached this far, assume scene is correct.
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
    ChatLink.doPanToToken(user, token);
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
    // return user.isGM || token.actor?.hasPerm(user, 'OWNER');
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
      ChatLink.targetToken(event, user, token, ctrlKey);
      return;
    }
    const shiftKey = event.shiftKey;
    if (shiftKey) {
      ChatLink.targetToken(event, user, token, ctrlKey);
    } else {
      ChatLink.controlToken(event, user, token, ctrlKey);
    }
  }
  /**
   * Animate the canvas to the center of a token.
   * @param {object} _user The current User, currently unused.
   * @param {object} token The token placeable to center on.
   * @returns {void}
   */
  static doPanToToken(_user, token) {
    //
    const scale = canvas.scene?._viewPosition.scale;
    canvas.animatePan({ x: token.x, y: token.y, scale: scale, duration: 500 });
    if (token && token.isVisible) {
      canvas.animatePan({ ...token.center, duration: 250 });
    }
  }
  /**
   * Control a token, releasing the other controlled tokens unless the control key is held.
   * @param {Event} _event The originating event, currently unused.
   * @param {object} _user The current User, currently unused.
   * @param {object} token The token placeable to control.
   * @param {boolean} ctrlKey Whether the control key is held.
   * @returns {void}
   */
  static controlToken(_event, _user, token, ctrlKey) {
    const releaseOthers = { releaseOthers: !ctrlKey };
    if (ctrlKey) {
      if (token._controlled) token.release();
      else token.control(releaseOthers);
      return;
    }
    if (token._controlled || canvas.tokens?.controlled.length !== 1) token.control(releaseOthers);
    else if (!token._controlled && canvas.tokens?.controlled.length === 1) token.control(releaseOthers);
    else token.release();
  }
  /**
   * Toggle the targeted state of a token.
   * @param {Event} _event The originating event, currently unused.
   * @param {object} _user The current User, currently unused.
   * @param {object} token The token placeable to target.
   * @param {boolean} ctrlKey Whether the control key is held.
   * @returns {void}
   */
  static targetToken(_event, _user, token, ctrlKey) {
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
   * Build the coordinates object used to reference a token position.
   * @param {object} token The token placeable to read.
   * @returns {{x: number, y: number, width: number, height: number}} The token coordinates.
   */
  static getCoords(token) {
    const result = { x: token.center.x, y: token.center.y, width: 1, height: 1 };
    return result;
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
ChatLink.clickTimeout = 250;
ChatLink.clickCount = 0;
/**
 * Build the localized warning shown when a speaker token is not in sight.
 * @param {object} data The interpolation data providing the speaker name.
 * @returns {string} The localized warning message.
 */
ChatLink.playerWarning = (data) => ChatLink.i18nFormat(CONSTANTS.MODULE_ID + ".notInSight", data);
ChatLink.showTooltip = true;
ChatLink.hoverTimeout = 1000;
ChatLink.hoverTimer = null;
/**
 * Localize a translation key.
 * @param {string} toTranslate The translation key.
 * @returns {string} The localized string.
 */
ChatLink.i18n = (toTranslate) => game.i18n.localize(toTranslate);
/**
 * Localize a translation key with interpolation data.
 * @param {string} toTranslate The translation key.
 * @param {string} toTranslate The translation key.
 * @param {object} data The interpolation data.
 * @returns {string} The localized string.
 */
ChatLink.i18nFormat = (toTranslate, data) => game.i18n.format(toTranslate, data);
/**
 * Forward a mouse enter event to the token of a speaker, when it is visible.
 * @param {Event} event The originating mouse event.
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
 @returns {void}
 */
ChatLink.hoverOut = (event) => {
  //
  const token = ChatLink.lastHoveredToken;
  if (token?.hover) {
    event.fromChat = true;
    //
    token._onHoverOut(event);
    ChatLink.lastHoveredToken = null;
  }
};
// export class TooltipHelper {
//     static getContent() {
//         let tips = game.user.isGM ? TooltipHelper.gmTips() : TooltipHelper.playerTips();
//         let tooltipData = {
//             title: game.i18n.localize(CONSTANTS.MODULE_ID+".instructionsTitle"),
//             tips: tips
//         }
//         //let template = Handlebars.compile(`{{> modules/${CONSTANTS.MODULE_ID}/templates/instructions.html}}`);
//         let template = Handlebars.compile(`{{> modules/${CONSTANTS.MODULE_ID}/templates/instructions.hbs }}`);
//         let content = template(tooltipData);
//         return content;
//     }
//     static gmTips() {
//         return [
//             game.i18n.localize(CONSTANTS.MODULE_ID+".gmClick"),
//             game.i18n.localize(CONSTANTS.MODULE_ID+".shiftClick"),
//             game.i18n.localize(CONSTANTS.MODULE_ID+".doubleClick"),
//             game.i18n.localize(CONSTANTS.MODULE_ID+".gmCtrlClick"),
//             game.i18n.localize(CONSTANTS.MODULE_ID+".gmCtrlShiftClick")
//         ]
//     }
//     static playerTips() {
//         return [
//             game.i18n.localize(CONSTANTS.MODULE_ID+".playerClick"),
//             game.i18n.localize(CONSTANTS.MODULE_ID+".shiftClick"),
//             game.i18n.localize(CONSTANTS.MODULE_ID+".doubleClick"),
//             game.i18n.localize(CONSTANTS.MODULE_ID+".playerCtrlClick"),
//             game.i18n.localize(CONSTANTS.MODULE_ID+".playerCtrlShiftClick")
//         ]
//     }
// }
