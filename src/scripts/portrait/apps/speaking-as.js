import $ from "../lib/jquery.js";
import CONSTANTS from "../constants.js";
import { i18n, i18nFormat } from "../lib/i18n.js";
import { logger } from "../../logger.js";
const CSS_PREFIX = `${CONSTANTS.MODULE_ID}--`;
const CSS_CURRENT_SPEAKER = CSS_PREFIX + "currentSpeaker";
const CHAT_MESSAGE_SUB_TYPES = {
  NONE: 0,
  DESC: 1,
  AS: 2,
};
let image;
// Add name
let text;
// Add buttons / indicators
let locked;
let lastHoveredToken;
let currentSpeakerDisplay;
// The context menu and the document listeners must survive a chat log re-render.
let currentSpeakerMenu;
let currentSpeakerMenuHost;
let chatInputListenersBound = false;
// An invalid warning pattern must be reported once, not on every keystroke.
let warningPattern = { source: null, regex: null };
function getThisSceneTokenObj(speaker) {
  let token = getTokenObj(speaker.token);
  if (!token) {
    token = getThisSceneTokenObjForActor(speaker.actor);
  }
  return token;
}
function getThisSceneTokenObjForActor(actorID) {
  let token = null;
  const scene = game.scenes?.get(game.user?.viewedScene);
  if (scene) {
    const thisSceneToken = scene.tokens.find((token) => {
      return token.actor && token.actor.id === actorID;
    });
    if (thisSceneToken) {
      token = getTokenObj(thisSceneToken.id);
    }
  }
  return token;
}
function getTokenObj(id) {
  if (!canvas.ready) {
    logger.info(`getTokenObj(${id}) bailed - canvas is not ready yet`);
    return undefined;
  }
  return canvas.tokens?.get(id);
}
/**
 * Initialize the speaking-as integration with the current speaker.
 * @returns {void}
 */
export const initSpeakingAs = function () {
  // The chat log can be rendered again, and the display must be restored every time.
  Hooks.on("renderChatLog", renderCurrentSpeaker);
  // Create our div
  currentSpeakerDisplay = document.createElement("div");
  currentSpeakerDisplay.classList.add(CSS_CURRENT_SPEAKER);
  // Add images
  image = `<img class="${CSS_CURRENT_SPEAKER}--icon">`;
  // Add name
  text = `<span class="${CSS_CURRENT_SPEAKER}--text"></span>`;
  // Add buttons / indicators
  locked = `<i class="fa-solid fa-unlock ${CSS_CURRENT_SPEAKER}--locked"></i>`;
  // Once: <i class="fa-solid fa-circle-1"></i>
  // Repeat: <i class="fa-solid fa-repeat"></i>
  let oocButton = $(
    $.parseHTML(
      `<i class="fa-solid fa-user ${CSS_CURRENT_SPEAKER}--button" data-tooltip=""><i class="${CSS_CURRENT_SPEAKER}--buttonInset fa-solid fa-inverse" mode="0"></i></i>`,
    ),
  );
  oocButton.click(function (event) {
    event.stopPropagation();
    let classes = ["", "fa-circle-1", "fa-repeat"];
    $(`.${CSS_CURRENT_SPEAKER}--buttonInset`).attr("mode", mode() >= 2 ? 0 : mode() + 1);
    $(`.${CSS_CURRENT_SPEAKER}--buttonInset`)
      .removeClass(classes.at(mode() - 1) ?? "")
      .addClass(classes.at(mode()));
    updateSpeaker();
  });
  $(currentSpeakerDisplay).append(image).append(text).append(locked).append(oocButton);
};
const hoverIn = (event, speaker) => {
  let token = getThisSceneTokenObj(speaker);
  if (token && token.isVisible) {
    event.fromChat = true;
    //
    token._onHoverIn(event);
    //
    lastHoveredToken = token;
  }
};
const hoverOut = (event) => {
  if (lastHoveredToken) {
    event.fromChat = true;
    //
    lastHoveredToken._onHoverOut(event);
    lastHoveredToken = null;
  }
};
const panToSpeaker = (speaker) => {
  panToToken(getThisSceneTokenObj(speaker));
};
const panToToken = (token) => {
  if (token && token.isVisible) {
    //
    const scale = Math.max(1, canvas.stage?.scale.x);
    canvas.animatePan({ ...token.center, scale, duration: 1000 });
  }
};
const hasTokenOnSheet = (actor) => {
  return !!getThisSceneTokenObjForActor(actor.id);
};
const selectActorToken = (actor) => {
  let token = getThisSceneTokenObjForActor(actor.id);
  token.control();
  panToToken(token);
};
function updateMessageData(messageData, ...args) {
  return messageData.updateSource.apply(messageData, args);
}
// https://github.com/cs96and/FoundryVTT-CGMP/blob/c9ff185fb5dcdde67815039dc78a5de409a24956/module/scripts/chat-resolver.js#L122
function convertToOoc(messageData) {
  // For all types of messages, change the speaker to the GM.
  // Convert in-character message to out-of-character, and remove the actor and token.
  const isInCharacter = CONST.CHAT_MESSAGE_STYLES.IC === messageData.style;
  const newStyle = isInCharacter ? CONST.CHAT_MESSAGE_STYLES.OOC : messageData.style;
  const user = messageData.author ?? game.users?.get(messageData.user);
  if (!user) {
    logger.warn(`Cannot convert the message to out of character: the author is unknown.`);
    return;
  }
  updateMessageData(messageData, {
    style: newStyle,
    speaker: {
      actor: isInCharacter ? null : messageData.speaker?.actor,
      alias: user.name,
      token: isInCharacter ? null : messageData.speaker?.token,
    },
  });
}
/**
 * Override the speaker of a message with the current speaking-as selection.
 * @param {object} messageData The message document being created.
 * @returns {void}
 */
export function overrideMessage(messageData) {
  if (mode() === 0) return;
  switch (messageData?.flags?.cgmp?.subType) {
    case CHAT_MESSAGE_SUB_TYPES.AS:
    case CHAT_MESSAGE_SUB_TYPES.DESC: {
      break;
    }
    default: {
      //
      convertToOoc(messageData, true);
      break;
    }
  }
  if (mode() === 1) {
    $(`.${CSS_CURRENT_SPEAKER}--buttonInset`).attr("mode", 0);
    $(`.${CSS_CURRENT_SPEAKER}--buttonInset`).removeClass("fa-circle-1");
    updateSpeaker();
  }
}
function mode() {
  const value = Number(document.querySelector(`.${CSS_CURRENT_SPEAKER}--buttonInset`)?.getAttribute("mode"));
  return Number.isFinite(value) ? value : 0;
}
/**
 * Update the stored speaker from the token controlled by the current User.
 * @returns {void}
 */
export function updateSpeaker() {
  // Get the token speaker, if it doesn't exist it turns undefined.
  let tokenDocument = null;
  const speaker = CONFIG.ChatMessage.documentClass.getSpeaker();
  if (speaker.scene && speaker.token)
    tokenDocument = foundry.utils.fromUuidSync(`Scene.${speaker.scene}.Token.${speaker.token}`);
  let name = speaker.alias;
  let lockReason = false;
  if (mode() !== 0) {
    lockReason = game.i18n.localize(`${CONSTANTS.MODULE_ID}.self-locked`);
    name = game.user?.name;
  }
  const speakerObject =
    name !== game.user?.name
      ? {
          actor: tokenDocument?.actor?.id,
          alias: name,
          scene: tokenDocument?.parent?.id ?? game.user?.viewedScene,
          token: tokenDocument?.id,
        }
      : {
          alias: name,
          scene: game.user?.viewedScene,
        };
  // Compatibility with Cautious Gamemaster's Pack
  // 1 - Disable Speaking as PC (GM ONLY, you can still speak as non-player owned tokens)
  // 2 - Force in Character (only ASSIGNED characters)
  // 3 - Force out of Character (always out of character)
  // If the module is active
  if (game.modules.get("CautiousGamemastersPack")?.active) {
    // If the user is a player and is forced to be always out of character (3)
    // If the user is a gamemaster and is forced to be always out of character (3)
    if (
      (game.user?.isGM && game.settings.get("CautiousGamemastersPack", "gmSpeakerMode") === 3) ||
      (!game.user?.isGM && game.settings.get("CautiousGamemastersPack", "playerSpeakerMode") === 3)
    ) {
      name = game.user?.name;
      lockReason = `${game.i18n.format(`${CONSTANTS.MODULE_ID}.locked`, { module: "Cautious Gamemaster's Pack" })}`;
    }
    // If the user is a gamemaster and cannot speak as PC tokens (1)
    if (
      game.user?.isGM &&
      game.settings.get("CautiousGamemastersPack", "gmSpeakerMode") === 1 &&
      tokenDocument?.actor?.hasPlayerOwner
    ) {
      name = game.user?.name;
      lockReason = `${game.i18n.format(`${CONSTANTS.MODULE_ID}.locked`, { module: "Cautious Gamemaster's Pack" })}`;
    }
    // If the user is a gamemaster and is forced to be always in character (2)
    if (
      (game.user?.isGM && game.settings.get("CautiousGamemastersPack", "gmSpeakerMode") === 2) ||
      (!game.user?.isGM && game.settings.get("CautiousGamemastersPack", "playerSpeakerMode") === 2)
    ) {
      //
      tokenDocument = game.user?.character?.prototypeToken;
      name = game.user?.character?.name;
      lockReason = `${game.i18n.format(`${CONSTANTS.MODULE_ID}.locked`, { module: "Cautious Gamemaster's Pack" })}`;
    }
  }
  // If a token is available and the user can speak as the character.
  if (tokenDocument && name !== game.user?.name) {
    //
    image = `<img src="${tokenDocument.texture?.src}" class="${CSS_CURRENT_SPEAKER}--icon" style="transform: scale(${tokenDocument.texture.scaleX})">`;
  } else {
    image = `<img src="${game.user?.avatar}" class="${CSS_CURRENT_SPEAKER}--icon">`;
  }
  text = `<span class="${CSS_CURRENT_SPEAKER}--text">${name}</span>`;
  locked = $(
    $.parseHTML(
      `<i class="fa-solid fa-unlock ${CSS_CURRENT_SPEAKER}--locked" data-tooltip="${game.i18n.localize(
        `${CONSTANTS.MODULE_ID}.unlocked`,
      )}"></i>`,
    ),
  );
  if (lockReason) {
    $(locked).attr("data-tooltip", lockReason);
    $(locked).removeClass("fa-unlock").addClass("fa-lock");
  }
  image = $(image);
  text = $(text);
  locked = $(locked);
  const textAndImage = $().add(image).add(text);
  textAndImage
    // hover over token
    .hover(
      (event) => {
        hoverIn(event, speakerObject);
      },
      (event) => {
        //
        hoverOut(event, speakerObject);
      },
    )
    // add hover glow on token
    .hover(function () {
      if (name !== game.user?.name) $(this).toggleClass(`shadow`);
    })
    // double click to pan to the token
    .dblclick(() => panToSpeaker(speakerObject));
  const applyDisplay = () => {
    const icon = document.querySelector(`.${CSS_CURRENT_SPEAKER}--icon`);
    if (icon && icon.getAttribute("src") !== image.attr("src")) {
      icon.replaceWith(image[0]);
    }
    const label = document.querySelector(`.${CSS_CURRENT_SPEAKER}--text`);
    if (label && label.textContent !== text.text()) {
      label.replaceWith(text[0]);
    }
    const lock = document.querySelector(`.${CSS_CURRENT_SPEAKER}--locked`);
    if (lock && lock.getAttribute("data-tooltip") !== locked.attr("data-tooltip")) {
      lock.replaceWith(locked[0]);
    }
    setTimeout(checkWarn, 0);
  };
  const imageElement = image[0];
  if (imageElement?.complete && imageElement.naturalWidth > 0) {
    applyDisplay();
  } else {
    imageElement?.addEventListener("load", applyDisplay, { once: true });
  }
}
function renderCurrentSpeaker() {
  if (game.settings.get(CONSTANTS.MODULE_ID, "enableSpeakingAs")) {
    const chatControls = document.getElementById("chat-controls") ?? document.querySelector("#chat .chat-controls");
    if (!chatControls?.parentElement) return;
    // "be last" magic trick from Supe
    setTimeout(async () => {
      chatControls.parentNode?.insertBefore(currentSpeakerDisplay, chatControls);
      // Apparently game.i18n.localize is not loaded when the button is added so it's here instead.
      $(`.${CSS_CURRENT_SPEAKER}--button`).attr("data-tooltip", i18n(`${CONSTANTS.MODULE_ID}.buttonHint`));
    }, 0);
    // Re-rendering the chat log replaces the controls host, so the menu follows the new host.
    const menuHost = chatControls.parentElement;
    if (currentSpeakerMenuHost !== menuHost) {
      // A menu that was never rendered has no element and cannot be animated closed.
      if (currentSpeakerMenu?.element) {
        currentSpeakerMenu.close({ animate: false });
      }
      currentSpeakerMenu = new foundry.applications.ux.ContextMenu(menuHost, "." + CSS_CURRENT_SPEAKER, [], {
        jQuery: false,
      });
      const originalRender = currentSpeakerMenu.render.bind(currentSpeakerMenu);
      currentSpeakerMenu.render = (...args) => {
        const actors = game.actors?.contents.filter((a) => a.isOwner && hasTokenOnSheet(a));
        const speakerOptions = [];
        for (let actor of actors) {
          speakerOptions.push({
            name: actor.name,
            icon: "",
            callback: () => {
              selectActorToken(actor);
            },
          });
        }
        currentSpeakerMenu.menuItems = speakerOptions;
        originalRender(...args);
      };
      currentSpeakerMenuHost = menuHost;
    }
    if (!chatInputListenersBound) {
      chatInputListenersBound = true;
      document.addEventListener("input", onChatContentChange);
      document.addEventListener("keyup", onChatContentChange);
      document.addEventListener("keydown", onChatKeydown);
    }
    setTimeout(() => updateSpeaker(), 0);
    // Remove Illandril's Chat Enhancements display
    if (game.modules.get("illandril-chat-enhancements")?.active) {
      document.getElementsByClassName("illandril-chat-enhancements--current-speaker")[0]?.remove();
    }
  }
}
/**
 * Clear the speaking-as warning highlight from the chat input.
 * @param {HTMLElement|null} input The chat input element.
 * @returns {void}
 */
function clearWarning(input) {
  input?.classList.remove(`${CSS_PREFIX}warning`);
  game.tooltip.deactivate();
}
/**
 * Re-evaluate the speaking-as warning after the chat input content changes.
 *
 * The v14 chat input is a <prose-mirror> element driven by ProseMirror, which applies
 * its changes without dispatching a native "input" event, so "keyup" is the event that
 * reports a typed character. The "input" event is kept for programmatic value changes.
 * @param {Event} event The originating input or key event.
 * @returns {void}
 */
function onChatContentChange(event) {
  if (!event.target?.closest?.("#chat-message")) return;
  checkWarn();
}
/**
 * Clear the speaking-as warning as soon as the User presses a key in the chat input.
 * @param {Event} event The originating key event.
 * @returns {void}
 */
function onChatKeydown(event) {
  const input = event.target?.closest?.("#chat-message");
  if (!input) return;
  clearWarning(input);
}
/**
 * Compile the warning pattern once per configured value and report an invalid one a single time.
 * @param {string} pattern The configured warning pattern.
 * @returns {RegExp|null} The compiled expression, or null when the pattern is invalid.
 */
function compileWarningPattern(pattern) {
  if (warningPattern.source === pattern) return warningPattern.regex;
  let regex = null;
  try {
    regex = new RegExp(pattern);
  } catch (error) {
    logger.warn(`Invalid speaking-as warning pattern: ${error.message}`);
  }
  warningPattern = { source: pattern, regex };
  return regex;
}
function checkWarn() {
  // Add a warning on key enter if the chat input contains quotes, as if you were talking in character.
  const input = document.getElementById("chat-message");
  const pattern = game.settings.get(CONSTANTS.MODULE_ID, "speakingAsWarningCharacters");
  const speakerName = document.querySelector(`.${CSS_CURRENT_SPEAKER}--text`)?.textContent ?? "";
  const value = typeof input?.value === "string" ? input.value : "";
  // Return if the setting is empty, if the User speaks out of character or if the message
  // contains a command that would deliberately make the User speak in or out of character.
  if (!pattern || speakerName !== game.user?.name || ["/ic", "/ooc", "/emote"].some((str) => value.includes(str))) {
    clearWarning(input);
    return;
  }
  const regex = compileWarningPattern(pattern);
  if (!regex) {
    clearWarning(input);
    return;
  }
  if (!regex.test(value)) {
    clearWarning(input);
    return;
  }
  input.classList.add(`${CSS_PREFIX}warning`);
  game.tooltip.activate(input, {
    text: i18nFormat(`${CONSTANTS.MODULE_ID}.speakingAs.buttonHint.warning`, {
      characters: pattern,
    }),
    direction: "LEFT",
  });
}
// Hooks.on("controlToken", updateSpeaker);
// Hooks.on('preCreateChatMessage', overrideMessage);
