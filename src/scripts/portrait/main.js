import $ from "./lib/jquery.js";
import { ChatPortrait } from "./ChatPortrait.js";
import CONSTANTS from "./constants.js";
import { initSpeakingAs, overrideMessage, updateSpeaker } from "./apps/speaking-as.js";
import { readySpeakAs, renderSidebarTabSpeakAs } from "./apps/speak-as.js";
const mapCombatTrackerPortrait = new Map();
/** Register portrait and speaker listeners once the settings store is ready. */
export function setupHooks() {
  if (game.settings.get(CONSTANTS.MODULE_ID, "enableSpeakingAs")) initSpeakingAs();
  Hooks.on("renderChatMessageHTML", async (message, element, context) => {
    const speakerInfo = {
      ...context,
      message,
      author: message.author,
      alias: context?.alias ?? message.alias ?? message.speaker?.alias,
    };
    await ChatPortrait.onRenderChatMessage(message, $(element), speakerInfo);
    setTimeout(function () {
      const log = document.querySelector("#chat-log");
      const shouldForceScroll = log ? ChatPortrait.shouldScrollToBottom(log) : false;
      if (log && shouldForceScroll) {
        log.scrollTo({ behavior: "smooth", top: log.scrollHeight });
      }
    }, 50);
  });
  Hooks.on("preCreateChatMessage", (message) => {
    if (message.speaker?.token) {
      const src = ChatPortrait.loadImagePathForChatMessage(message.speaker);
      if (src) message.updateSource({ flags: { [CONSTANTS.MODULE_ID]: { src } } });
    }
    if (game.settings.get(CONSTANTS.MODULE_ID, "enableSpeakingAs")) overrideMessage(message);
  });
  Hooks.on("controlToken", () => {
    if (game.settings.get(CONSTANTS.MODULE_ID, "enableSpeakingAs")) {
      updateSpeaker();
    }
  });
}
/** Register sidebar and combat tracker integration once the world is ready. */
export async function readyHooks() {
  if (game.settings.get(CONSTANTS.MODULE_ID, "enableSpeakAs")) {
    if (!customElements.get("ms-dropdown-chat-portrait")) {
      try {
        await import("./lib/dd.min.js");
      } catch (error) {
        // Browsers without customized built-in elements can still use the native select.
        console.warn(`${CONSTANTS.MODULE_ID} | Using the native speaker selector.`, error);
      }
    }
    readySpeakAs();
  }
  Hooks.on("renderChatLog", () => {
    if (game.settings.get(CONSTANTS.MODULE_ID, "enableSpeakAs")) {
      renderSidebarTabSpeakAs();
    }
  });
  // debug("Ready Hooks processing");
  // When the combat tracker is rendered, we need to completely replace
  // its HTML with a custom version.
  Hooks.on("renderCombatTracker", async (_app, html) => {
    if (game.settings.get(CONSTANTS.MODULE_ID, "applyOnCombatTracker")) {
      // If there's as combat, we can proceed.
      if (game.combat) {
        // Retrieve a list of the combatants
        const combatants = game.combat?.combatants;
        combatants.forEach(async (c) => {
          // Add class to trigger drag events.
          const $combatant = $(html).find(`.combatant[data-combatant-id="${c.id}"]`);
          //$combatant.addClass('actor-elem');
          //
          const img = $combatant.find(".token-image")[0];
          if (!img) return;
          const tokenID = c.token?.id;
          let imgPath = CONSTANTS.DEF_TOKEN_IMG_PATH;
          if (!mapCombatTrackerPortrait.get(tokenID)) {
            const actorID = c.actor?.id;
            const token = c.token;
            if (!token) return;
            let userID = "";
            let isOwnedFromPLayer = false;
            let useTokenImage = ChatPortrait.settings.useTokenImage;
            const actor = token.actor;
            const doNotUseTokenImageWithSpecificType = ChatPortrait.settings
              .doNotUseTokenImageWithSpecificType
              ? String(ChatPortrait.settings.doNotUseTokenImageWithSpecificType).split(",")
              : [];
            if (
              doNotUseTokenImageWithSpecificType.length > 0 &&
              doNotUseTokenImageWithSpecificType.includes(actor?.type)
            ) {
              useTokenImage = false;
            }
            if (ChatPortrait.settings.useAvatarImage && !useTokenImage) {
              // if user not admin is owner of the token
              //userID = (!game.user?.isGM && token.actor?.hasPerm(<User>game.user, "OWNER")) ? <string>game.user?.id : "";
              //userID = (!game.user?.isGM && (token.document.permission === CONST.DOCUMENT_OWNERSHIP_LEVELS.OWNER)) ? <string>game.user?.id : "";
              const permissions = token.actor?.ownership;
              for (const keyPermission in permissions) {
                const valuePermission = permissions[keyPermission];
                if (game.user?.isGM) {
                  if (
                    game.user?.id !== keyPermission &&
                    valuePermission === CONST.DOCUMENT_OWNERSHIP_LEVELS.OWNER
                  ) {
                    userID = keyPermission;
                    break;
                  }
                } else {
                  if (
                    game.user?.id === keyPermission &&
                    valuePermission === CONST.DOCUMENT_OWNERSHIP_LEVELS.OWNER
                  ) {
                    userID = game.user?.id;
                    isOwnedFromPLayer = true;
                    break;
                  }
                }
              }
            }
            const sceneID = c.sceneId ?? token.parent?.id;
            imgPath = ChatPortrait.loadImagePathForCombatTracker(
              tokenID,
              actorID,
              userID,
              sceneID,
              isOwnedFromPLayer,
            );
            if (imgPath?.includes(".webm")) {
              try {
                const imgThumb = await foundry.helpers.media.ImageHelper.createThumbnail(imgPath);
                if (imgPath.includes(".webm")) {
                  imgPath = imgThumb.thumb;
                } else {
                  imgPath = imgThumb.src;
                }
              } catch {
                //img.src = imgPath;
              }
            }
            mapCombatTrackerPortrait.set(tokenID, imgPath);
          } else {
            imgPath = mapCombatTrackerPortrait.get(tokenID);
          }
          if (imgPath) {
            img.src = imgPath;
            img.setAttribute("data-src", imgPath);
          }
        });
      } else {
        mapCombatTrackerPortrait.clear();
      }
    }
  });
  Hooks.on("renderSettingsConfig", (_app, html) => {
    // Add colour pickers to the Configure Game Settings: Module Settings menu
    const nameBorderColor = `${CONSTANTS.MODULE_ID}.borderColor`;
    const colourBorderColor = game.settings.get(CONSTANTS.MODULE_ID, "borderColor");
    $("<input>")
      .attr("type", "color")
      .attr("data-edit", nameBorderColor)
      .val(colourBorderColor)
      .insertAfter($(`input[name="${nameBorderColor}"]`, html).addClass("color"));
    const nameCustomStylingMessageText = `${CONSTANTS.MODULE_ID}.customStylingMessageText`;
    $(`input[name="${nameCustomStylingMessageText}"]`)
      .attr(
        "placeholder",
        `.chat-portrait-text-size-name-dnd5e .chat-portrait-system-dnd5e {
			display: flex;
			margin: auto;
		}
		`,
      )
      .attr("id", nameCustomStylingMessageText)
      .each(function () {
        const style = $(this).attr("style");
        const name = $(this).attr("name");
        const id = $(this).attr("id");
        const datadtype = $(this).attr("data-dtype");
        const value = $(this).attr("value");
        const placeholder = $(this).attr("placeholder");
        const textbox = $(document.createElement("textarea"))
          .attr("style", style)
          .attr("name", name)
          .attr("id", id)
          .attr("data-dtype", datadtype)
          .attr("value", value)
          .attr("placeholder", placeholder);
        textbox.val(value);
        $(this).replaceWith(textbox);
      });
    const nameCustomStylingMessageImage = `${CONSTANTS.MODULE_ID}.customStylingMessageImage`;
    $(`input[name="${nameCustomStylingMessageImage}"]`)
      .attr(
        "placeholder",
        `.chat-portrait-image-size-name-dnd5e .chat-portrait-system-dnd5e {
			display: flex;
			margin: auto;
		}
		`,
      )
      .attr("id", nameCustomStylingMessageImage)
      .each(function () {
        const style = $(this).attr("style");
        const name = $(this).attr("name");
        const id = $(this).attr("id");
        const datadtype = $(this).attr("data-dtype");
        const value = $(this).attr("value");
        const placeholder = $(this).attr("placeholder");
        const textbox = $(document.createElement("textarea"))
          .attr("style", style)
          .attr("name", name)
          .attr("id", id)
          .attr("data-dtype", datadtype)
          .attr("value", value)
          .attr("placeholder", placeholder);
        textbox.val(value);
        $(this).replaceWith(textbox);
      });
  });
}
