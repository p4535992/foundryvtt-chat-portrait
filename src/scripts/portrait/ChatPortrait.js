import { ChatLink } from "./Chatlink.js";
import { SettingsForm } from "./settings-form.js";
import { ImageReplacerData } from "./ChatPortraitModels.js";
import CONSTANTS from "./constants.js";
import { moduleApi as API } from "../api.js";
import { i18n } from "./lib/i18n.js";
import { logger } from "../logger.js";
/**
 * Main class wrapper for all of our features.
 */
export class ChatPortrait {
  /**
   * Render the Chat Portrait decorations on a chat message element.
   * @param {object} chatMessage The ChatMessage document being rendered.
   * @param {HTMLElement} html The pending message element provided by `renderChatMessageHTML`.
   * @param {object} speakerInfo Speaker, author and message context.
   * @param {object} [imageReplacer] Optional image replacer configuration.
   * @returns {HTMLElement|undefined|null} The message element, or undefined when already decorated.
   */
  static onRenderChatMessage(chatMessage, html, speakerInfo, imageReplacer) {
    let doNotStyling = false;
    let doNotPrintPortrait = false;
    let doOnlyPortrait = false;
    const gameSystemId = API.retrieveSystemId();
    // PATCH Compatibility with DF Chat Enhancements module
    // multiple portrait when chat merged by DF Chat Enhancements
    const elementMessageHeaderBySystem1 = html.querySelectorAll(`.chat-portrait-message-header-${gameSystemId}`);
    // TODO TO REMOVE
    const elementMessageHeaderBySystem2 = html.querySelectorAll(`.chat-portrait-message-portrait-${gameSystemId}`);
    // TODO TO REMOVE
    const elementMessageHeaderBySystem3 = html.querySelectorAll(".chat-portrait-message-portrait");
    if (
      elementMessageHeaderBySystem1?.length > 0 ||
      elementMessageHeaderBySystem2?.length > 0 ||
      elementMessageHeaderBySystem3?.length > 0
    ) {
      return undefined;
    }
    // PreHook (can abort the interaction with the door)
    if (Hooks.call("ChatPortraitEnabled", chatMessage, html, speakerInfo) === false) {
      return html;
    }
    if (!ChatPortrait.shouldOverrideMessageStyling(speakerInfo)) {
      // Do not style this
      doNotStyling = true;
    }
    if (!ChatPortrait.settings.displaySettingWhisperToOther && ChatPortrait.isWhisperToOther(speakerInfo)) {
      // Don't update whispers that the current player isn't privy to
      doNotStyling = true;
    }
    const messageType = ChatPortrait.getMessageTypeVisible(speakerInfo);
    if (!ChatPortrait.settings.displaySettingOTHER && messageType === CONST.CHAT_MESSAGE_STYLES.OTHER) {
      doNotStyling = true;
    }
    if (!ChatPortrait.settings.displaySettingOOC && messageType === CONST.CHAT_MESSAGE_STYLES.OOC) {
      doNotStyling = true;
    }
    if (!ChatPortrait.settings.displaySettingIC && messageType === CONST.CHAT_MESSAGE_STYLES.IC) {
      doNotStyling = true;
    }
    if (!ChatPortrait.settings.displaySettingEMOTE && messageType === CONST.CHAT_MESSAGE_STYLES.EMOTE) {
      doNotStyling = true;
    }
    if (!ChatPortrait.settings.displaySettingWHISPER && chatMessage.whisper?.length) {
      doNotStyling = true;
    }
    if (!ChatPortrait.settings.displaySettingROLL && chatMessage.rolls?.length) {
      doNotStyling = true;
    }
    if (ChatPortrait.settings.disablePortraitForAliasGmMessage) {
      const userByAlias = game.users?.find((u) => {
        return (speakerInfo.alias === u.name || speakerInfo.author?.name === u.name) && u?.isGM;
      });
      if (userByAlias) {
        doNotStyling = true;
      }
    }
    // PATCH MODULE NARRATOR TOOLS
    // Do not styling narrator message because it's make no sense the module has is own css customizing
    if (speakerInfo.alias === i18n("NT.Narrator")) {
      //  && game.modules.get('narrator-tools')?.active
      return html;
    }
    // PATCH MODULE koboldworks-turn-announcer
    const isTurnAnnouncer = html.querySelector(".message-content .turn-announcer .portrait");
    if (isTurnAnnouncer) {
      //  && game.modules.get('koboldworks-turn-announcer')?.active
      const size = ChatPortrait.settings.portraitSize;
      if (size && size > 0) {
        isTurnAnnouncer.style.width = size + "px";
        isTurnAnnouncer.style.height = size + "px";
        isTurnAnnouncer.style.flex = "0 0 " + size + "px";
      }
      doNotStyling = true;
    }
    // PATCH MODULE TOKEN BAR  - IS MONK TOKEN BAR XP
    const isMonkTokenBarXP = html.querySelector(".message-content")?.firstElementChild?.classList;
    if (isMonkTokenBarXP && isMonkTokenBarXP.length > 0) {
      if (isMonkTokenBarXP.contains("monks-tokenbar") && isMonkTokenBarXP.contains("assignxp")) {
        doNotStyling = true;
      }
    }
    // PATCH IRON MONK LITTLE UTILITIES ROUND UP MESSAGE
    const isMonkLittleUtilitiesRoundUp = foundry.utils.getProperty(
      chatMessage,
      `flags.monks-little-details.roundmarker`,
    );
    if (String(isMonkLittleUtilitiesRoundUp) === "true") {
      doNotStyling = true;
    }
    // PATCH IRON MONK SHOP ACTION
    const isMonkEnhancedJournal = foundry.utils.getProperty(chatMessage, `flags.monks-enhanced-journal.action`);
    if (isMonkEnhancedJournal) {
      doOnlyPortrait = true;
    }
    // PATCH MODULE CHAT IMAGE
    const isChatImage = html.querySelector(".message-content .chat-images-container img");
    if (isChatImage) {
      isChatImage.style.width = "100%";
      isChatImage.style.height = "100%";
      doNotStyling = true;
    }
    // PATCH INNOCENTI LOOT
    const isInnocentiLoot = html.querySelector(".message-content .innocenti-loot");
    if (isInnocentiLoot) {
      doNotStyling = true;
    }
    // PATCH MONK UTILTIIES ROUND UP (https://github.com/ShoyuVanilla/FoundryVTT-Chat-Portrait/issues/121)
    const isMonkRoundup = html.querySelector(".message-content .round-marker");
    if (isMonkRoundup) {
      doNotStyling = true;
    }
    // PATCH DragonFlagon Chat Enhancements
    let hasBottom = false;
    let hasMiddle = false;
    if (html.classList.contains(`dfce-cm-middle`)) {
      hasMiddle = true;
    }
    if (html.classList.contains(`dfce-cm-bottom`)) {
      hasBottom = true;
    }
    if (hasBottom || hasMiddle) {
      doNotPrintPortrait = true;
    }
    // MULTISYSTEM MANAGEMENT
    let messageSenderElement;
    let messageHeaderElementBase;
    let elementItemImageList;
    let elementItemNameList;
    let elementItemContentList;
    let elementItemTextList;
    messageSenderElement = html.querySelector(".message-sender");
    if (!messageSenderElement) {
      messageSenderElement = html.querySelector(".chat-card");
    }
    messageHeaderElementBase = html.querySelector(".message-header");
    if (!messageHeaderElementBase) {
      messageHeaderElementBase = html.querySelector(".card-header");
    }
    elementItemImageList = html.querySelectorAll(".message-content img");
    if (!elementItemImageList.length) {
      elementItemImageList = html.querySelectorAll(".card-content img");
    }
    elementItemNameList = html.querySelectorAll(".message-content h3");
    if (!elementItemNameList.length) {
      elementItemNameList = html.querySelectorAll(".card-content h3");
    }
    elementItemContentList = html.querySelectorAll(".message-content");
    if (!elementItemContentList.length) {
      elementItemContentList = html.querySelectorAll(".card-content");
    }
    elementItemTextList = html.querySelectorAll(".message-header .flavor-text");
    if (!elementItemTextList.length) {
      elementItemTextList = html.querySelectorAll(".card-header p");
    }
    // dnd5e 6.x renders attack, spell and feature cards as an empty shell and fills the card after
    // this hook, so wait for the text instead of skipping the message (issue #64).
    const contentElement = elementItemContentList[0];
    if (!ChatPortrait.hasMessageContentText(contentElement?.innerText)) {
      if (contentElement) {
        ChatPortrait.decorateWhenContentArrives(chatMessage, html, speakerInfo, imageReplacer);
      }
      return html;
    }

    if (ChatPortrait.settings.disableChatPortrait) {
      doNotPrintPortrait = true;
    }

    if (doNotStyling) {
      /*
      const headerImageElement2 = document.createElement("header");
      headerImageElement2.classList.add("message-header");
      headerImageElement2.classList.add("chat-portrait-flexrow");
      if (!headerImageElement2.classList.contains(`chat-portrait-message-content-${gameSystemId}`)) {
        headerImageElement2.classList.add(`chat-portrait-message-content-${gameSystemId}`);
      }
      const messageHeaderElement2 = <HTMLElement>(
        messageHeaderElementBase.parentElement?.insertBefore(
          headerImageElement2,
          messageHeaderElementBase.parentElement?.firstChild
        )
      );
      const headerTextElement2 = document.createElement("h4");
      headerTextElement2.classList.add("message-sender");
      headerTextElement2.classList.add(`chat-portrait-text-content-name-${gameSystemId}`);
      messageHeaderElement2.appendChild(headerTextElement2);

      const headerImageElement = document.createElement("header");
      headerImageElement.classList.add("message-header");
      headerImageElement.classList.add("chat-portrait-flexrow");
      if (!headerImageElement.classList.contains(`chat-portrait-message-header-${gameSystemId}`)) {
        headerImageElement.classList.add(`chat-portrait-message-header-${gameSystemId}`);
      }
      const messageHeaderElement = <HTMLElement>(
        messageHeaderElementBase.parentElement?.insertBefore(
          headerImageElement,
          messageHeaderElementBase.parentElement?.firstChild
        )
      );
      // Text is transfer to header
      const headerTextElement = document.createElement("h4");
      if (messageSenderElement.textContent) {
        headerTextElement.innerHTML = <string>messageSenderElement.innerHTML;
      } else {
        const useTokenName: boolean = ChatPortrait.settings.useTokenName;
        const speaker = speakerInfo.message.speaker;
        const actorName = (ChatPortrait.getActorName(speaker) || "").trim();
        const tokenName = (ChatPortrait.getTokenName(speaker) || "").trim();
        if (useTokenName) {
          headerTextElement.innerHTML = tokenName;
        } else {
          headerTextElement.innerHTML = actorName;
        }
      }
      headerTextElement.classList.add("message-sender");
      headerTextElement.classList.add(`chat-portrait-text-header-name-${gameSystemId}`);
      messageHeaderElement.appendChild(headerTextElement);
      messageSenderElement.textContent = "";
      */
      let authorColor;
      if (speakerInfo.author) {
        authorColor = speakerInfo.author.color;
      } else {
        //
        authorColor = speakerInfo?.user?.color;
      }
      const messageData = speakerInfo.message;
      ChatPortrait.setCustomStylingText(html, messageData, authorColor, gameSystemId);
      ChatPortrait.setChatMessageBackground(html, messageData, authorColor);
      ChatPortrait.setChatMessageBorder(html, messageData, authorColor);
      if (ChatPortrait.settings.displayPlayerName) {
        ChatPortrait.appendPlayerName(messageHeaderElementBase, messageSenderElement, speakerInfo.author, gameSystemId);
      }
      if (ChatPortrait.settings.displayMessageTag) {
        ChatPortrait.injectMessageTag(html, speakerInfo, messageHeaderElementBase, gameSystemId);
        ChatPortrait.injectWhisperParticipants(html, speakerInfo, gameSystemId);
      }
      ChatLink.prepareEvent(chatMessage, html, speakerInfo, gameSystemId);
      return html;
    } else {
      //
      return ChatPortrait.onRenderChatMessageInternal(
        chatMessage,
        html,
        speakerInfo,
        messageSenderElement,
        messageHeaderElementBase,
        elementItemImageList,
        elementItemNameList,
        elementItemContentList,
        elementItemTextList,
        imageReplacer,
        gameSystemId,
        doNotPrintPortrait,
        doOnlyPortrait,
      );
    }
  }
  /**
   * Whether a message content shows text beyond whitespace and line breaks.
   * @param {string} [text] The text of the message content.
   * @returns {boolean} True when the content shows something.
   */
  static hasMessageContentText(text) {
    return !!text && !!text.replace(/(\r\n|\r|\n)/g, "").trim();
  }

  /**
   * Decorate a message whose content is filled after the render hook.
   *
   * dnd5e 6.x renders attack, spell and feature cards as an empty shell and fills the card
   * afterwards without a second render, so the portrait and the colours were never applied
   * (issue #64). The decoration runs again as soon as the content shows text.
   * @param {object} chatMessage The ChatMessage document being rendered.
   * @param {HTMLElement} html The pending message element.
   * @param {object} speakerInfo Speaker, author and message context.
   * @param {object} [imageReplacer] Optional image replacer configuration.
   * @returns {void}
   */
  static decorateWhenContentArrives(chatMessage, html, speakerInfo, imageReplacer) {
    if (html.dataset.chatPortraitPending === "1") {
      return;
    }
    html.dataset.chatPortraitPending = "1";
    const hasContent = () =>
      [...html.querySelectorAll(".message-content, .card-content")].some((element) =>
        ChatPortrait.hasMessageContentText(element.innerText),
      );
    const stop = () => {
      observer.disconnect();
      clearTimeout(timeout);
      delete html.dataset.chatPortraitPending;
    };
    const decorate = () => {
      stop();
      ChatPortrait.onRenderChatMessage(chatMessage, html, speakerInfo, imageReplacer);
    };
    const observer = new MutationObserver(() => {
      if (hasContent()) {
        decorate();
      }
    });
    observer.observe(html, { childList: true, subtree: true, characterData: true });
    // A message that never receives content must not keep an observer alive.
    const timeout = setTimeout(stop, 10000);
    if (hasContent()) {
      decorate();
    }
  }

  /**
   * Apply the portrait decoration to a message, optionally skipping the styling phase.
   * @param {object} chatMessage The ChatMessage document being rendered.
   * @param {HTMLElement} html The rendered chat message element.
   * @param {object} speakerInfo Speaker, author and message context.
   * @param {HTMLElement} messageSender The element holding the sender text.
   * @param {HTMLElement} messageHeaderBase The header element of the message.
   * @param {NodeListOf<HTMLElement>} elementItemImageList The item images of the message.
   * @param {NodeListOf<HTMLElement>} elementItemNameList The item names of the message.
   * @param {NodeListOf<HTMLElement>} elementItemContentList The content elements of the message.
   * @param {NodeListOf<HTMLElement>} elementItemTextList The flavor text elements of the message.
   * @param {object} _imageReplacer The image replacer configuration, currently unused.
   * @param {string} gameSystemId The active game system identifier.
   * @param {boolean} doNotPrintPortrait Whether the portrait image must be hidden.
   * @param {boolean} doOnlyPortrait Whether only the portrait must be applied.
   * @returns {Promise<HTMLElement|null>|undefined} The message element, or null when the message is unusable.
   */
  static onRenderChatMessageInternal(
    chatMessage,
    html,
    speakerInfo,
    messageSender,
    messageHeaderBase,
    elementItemImageList,
    elementItemNameList,
    elementItemContentList,
    elementItemTextList,
    _imageReplacer,
    gameSystemId,
    doNotPrintPortrait,
    doOnlyPortrait,
  ) {
    const messageDataBase = speakerInfo;
    let imgPath;
    let authorColor = "black";
    if (messageDataBase.author) {
      authorColor = messageDataBase.author.color;
    } else {
      //
      authorColor = messageDataBase?.user?.color;
    }
    let speaker;
    if (speakerInfo.message?.author) {
      speaker = speakerInfo;
    }
    if (!speaker && speakerInfo.message) {
      speaker = speakerInfo.message.speaker;
    }
    if (!speaker) {
      speaker = speakerInfo;
    }
    if (speaker && !speaker.alias && speaker.document?.alias) {
      speaker.alias = speaker.document?.alias;
    }
    const message = speaker ? (speaker.message ? speaker.message : speaker.document) : null;
    if (!message) {
      logger.warn(
        'No message thi is usually a error from other modules like midi-qol, dnd5e helper, ecc you can try to use the "preCreateChatMessage" hook by enable the module setting',
      );
      return null;
    }
    const useTokenName = ChatPortrait.settings.useTokenName;
    if (useTokenName) {
      ChatPortrait.replaceSenderWithTokenName(messageSender, speaker);
    }
    if (ChatPortrait.shouldOverrideMessageUnknown(messageDataBase)) {
      imgPath = CONSTANTS.DEF_TOKEN_IMG_PATH;
    } else {
      imgPath = ChatPortrait.loadImagePathForChatMessage(speaker);
    }
    const chatPortraitCustomData = {
      customIconPortraitImage: imgPath,
      customImageReplacer: {},
      customImageReplacerData: API.imageReplacerIconizer,
    };
    Hooks.call("ChatPortraitReplaceData", chatPortraitCustomData, chatMessage);
    if (chatPortraitCustomData.customIconPortraitImage) {
      imgPath = chatPortraitCustomData.customIconPortraitImage;
    }
    // ty to Mejari for the contribute
    let imageReplacerToUse = [];
    if (
      !!chatPortraitCustomData.customImageReplacerData &&
      typeof chatPortraitCustomData.customImageReplacerData === "object"
    ) {
      imageReplacerToUse = chatPortraitCustomData.customImageReplacerData;
    } else if (
      chatPortraitCustomData.customImageReplacer &&
      !!chatPortraitCustomData.customImageReplacer &&
      typeof chatPortraitCustomData.customImageReplacer === "object"
    ) {
      const imageReplacerToUseOLD = chatPortraitCustomData.customImageReplacer;
      for (const key in imageReplacerToUseOLD) {
        imageReplacerToUse.push({
          name: key,
          icon: imageReplacerToUseOLD[key],
        });
      }
    }
    return ChatPortrait.generatePortraitImageElement(imgPath, gameSystemId).then((imgElement) => {
      // Very very rare use case ????
      if (!imgElement) {
        imgElement = document.createElement("img");
        imgElement.src = "";
        const size = ChatPortrait.settings.portraitSize;
        if (size && size > 0) {
          imgElement.width = size;
          imgElement.height = size;
        }
        // WE TRY TO GET THE AVATAR IMAGE ANYWAY
        if (ChatPortrait.settings.useAvatarImage) {
          imgElement.src = ChatPortrait.getUserAvatarImageFromChatMessage(speaker);
        }
        if (!imgElement.src || imgElement.src.length <= 0) {
          imgElement.src = CONSTANTS.INV_UNIDENTIFIED_BOOK;
        }
        if (!imgElement.classList.contains(`chat-portrait-message-portrait-${gameSystemId}`)) {
          imgElement.classList.add(`chat-portrait-message-portrait-${gameSystemId}`);
        }
      }
      // const headerTextElement = <HTMLElement>document.querySelector(".message-header");
      // headerTextElement.prepend(imgElement);
      const headerTextElement = messageHeaderBase; //<HTMLElement>html.find('.message-header')[0];
      headerTextElement.prepend(imgElement);
      if (!headerTextElement.classList.contains(`chat-portrait-message-header-${gameSystemId}`)) {
        headerTextElement.classList.add(`chat-portrait-message-header-${gameSystemId}`);
      }
      const headerTextElement3 = document.createElement("h4");
      if (!headerTextElement3.classList.contains(`chat-portrait-text-content-name-${gameSystemId}`)) {
        headerTextElement3.classList.add(`chat-portrait-text-content-name-${gameSystemId}`);
      }
      if (!headerTextElement3.classList.contains(`chat-portrait-flexrow`)) {
        headerTextElement3.classList.add(`chat-portrait-flexrow`);
      }
      const messageContent = html.querySelector(".message-content");
      messageContent?.insertBefore(headerTextElement3, messageContent.firstChild);
      /*
      // I need this orribile piece of code for better manage the multisystem use case
      const headerImageElement3 = document.createElement("header");
      // headerImageElement3.classList.add("message-header");
      headerImageElement3.classList.add("chat-portrait-flexrow");
      if (!headerImageElement3.classList.contains(`chat-portrait-message-content-${gameSystemId}`)) {
        headerImageElement3.classList.add(`chat-portrait-message-content-${gameSystemId}`);
      }
      const messageHeaderElement3 = <HTMLElement>(
        messageHeaderBase.parentElement?.insertBefore(
          headerImageElement3,
          messageHeaderBase.parentElement?.firstChild
        )
      );
      const headerTextElement3 = document.createElement("h4");
      headerTextElement3.classList.add("message-sender");
      headerTextElement3.classList.add(`chat-portrait-text-content-name-${gameSystemId}`);
      messageHeaderElement3.appendChild(headerTextElement3);

      const headerImageElement = document.createElement("header");
      // headerImageElement.classList.add("message-header");
      headerImageElement.classList.add("chat-portrait-flexrow");
      if (!headerImageElement.classList.contains(`chat-portrait-message-header-${gameSystemId}`)) {
        headerImageElement.classList.add(`chat-portrait-message-header-${gameSystemId}`);
      }
      headerImageElement.appendChild(imgElement);

      const messageHeader = <HTMLElement>(
        messageHeaderBase.parentElement?.insertBefore(
          headerImageElement,
          messageHeaderBase.parentElement?.firstChild
        )
      );
      // Text is transfer to header
      const headerTextElement = document.createElement("h4");
      if (messageSender.textContent) {
        headerTextElement.innerHTML = <string>messageSender.innerHTML;
      } else {
        const useTokenName: boolean = ChatPortrait.settings.useTokenName;
        const speaker = speakerInfo.message.speaker;
        const actorName = (ChatPortrait.getActorName(speaker) || "").trim();
        const tokenName = (ChatPortrait.getTokenName(speaker) || "").trim();
        if (useTokenName) {
          headerTextElement.innerHTML = tokenName;
        } else {
          headerTextElement.innerHTML = actorName;
        }
      }
      headerTextElement.classList.add("message-sender");
      headerTextElement.classList.add(`chat-portrait-text-header-name-${gameSystemId}`);
      messageHeader.appendChild(headerTextElement);

      const messageMetadata: HTMLElement = <HTMLElement>html.find(".message-metadata")[0];
      messageHeader.appendChild(messageMetadata);
      // hide old header
      if (<HTMLElement>messageSender.parentElement) {
        (<HTMLElement>messageSender.parentElement).style.display = "none";
      }
      */
      if (doOnlyPortrait) {
        return html;
      }
      const messageData = messageDataBase.message;
      // GOD HELP ME: Use case where we not must prepend the image or imagReplacer
      // PATCH
      const isRollTable = messageData.flags?.core?.RollTable ? true : false;
      let messageHtmlContent;
      try {
        const template = document.createElement("template");
        template.innerHTML = messageData.content ?? "";
        messageHtmlContent = template.content.firstElementChild;
      } catch {
        messageHtmlContent = undefined;
      }
      // PATCH CUB - Enhanced Cconditions
      const isEnhancedConditionsCUB = messageHtmlContent
        ? messageHtmlContent.classList.contains("enhanced-conditions")
        : false;
      // PATCH MIDIQOL - SAVE DISPLAY
      const isMidiDisplaySave = messageHtmlContent
        ? !!messageHtmlContent.querySelector(".midi-qol-saves-display")
        : false;
      // PATCH STARWARSFFG SYSTEM - DICE ROLL
      const isStarwarsffgDiceRoll = messageHtmlContent
        ? messageHtmlContent.classList.contains("starwarsffg") && messageHtmlContent.classList.contains("dice-roll")
        : false;
      const doNotPrependImage = isRollTable || isEnhancedConditionsCUB || isMidiDisplaySave || isStarwarsffgDiceRoll;
      const doNotImageReplacer = isMidiDisplaySave;
      if (doNotPrintPortrait) {
        imgElement.style.display = "none";
      } else if (ChatPortrait.settings.hideSystemPortrait) {
        // The game system may draw its own avatar in the header, even after this hook runs,
        // so the stylesheet hides it through this class instead of a one-off DOM change.
        html.classList.add("chat-portrait-hide-system-portrait");
      }
      ChatPortrait.setImageBorder(imgElement, authorColor);
      // Place the image to left of the header by injecting the HTML
      // const messageHeader: HTMLElement = <HTMLElement>html.find('.message-header')[0];
      // TODO OLD SETTING ??
      // messageHeader.prepend(imgElement);
      /*
      if (ChatPortrait.settings.flavorNextToPortrait) {
        const flavorElement: JQuery = html.find(".flavor-text");
        if (flavorElement && flavorElement.length > 0) {
          const copiedElement: Node = <Node>flavorElement[0]?.cloneNode(true);
          flavorElement.remove();
          const brElement: HTMLElement = document.createElement("br");

          messageSender.appendChild(brElement);
          messageSender.appendChild(copiedElement);
        }
      }
      */
      // Default style
      if (!messageSender.classList.contains(`chat-portrait-text-size-name-${gameSystemId}`)) {
        messageSender.classList.add(`chat-portrait-text-size-name-${gameSystemId}`);
        messageSender.style.alignSelf = "center";
      }
      // Update size text name by settings
      if (ChatPortrait.settings.textSizeName > 0) {
        const size = ChatPortrait.settings.textSizeName;
        messageSender.style.fontSize = size + "px";
      }
      //   if (ChatPortrait.shouldOverrideMessageUnknown(messageData)) {
      //     messageSender.innerText = ChatPortrait.settings.displayUnknownPlaceHolderActorName; //'Unknown Actor';
      //   }
      // TODO can't remember why i'm doing this
      // if (!headerTextElement.classList.contains(`chat-portrait-text-size-name-${gameSystemId}`)) {
      // 	headerTextElement.classList.add(`chat-portrait-text-size-name-${gameSystemId}`);
      // 	headerTextElement.style.alignSelf = "center";
      // }
      // Update size text name by settings
      if (ChatPortrait.settings.textSizeName > 0) {
        const size = ChatPortrait.settings.textSizeName;
        headerTextElement.style.fontSize = size + "px";
      }
      //   if (ChatPortrait.shouldOverrideMessageUnknown(messageData)) {
      //     headerTextElement.innerText = ChatPortrait.settings.displayUnknownPlaceHolderActorName; //'Unknown Actor';
      //   }
      // Add click listener to image and text
      ChatLink.prepareEventImage(chatMessage, html, speaker, gameSystemId);
      // Update size item image by settings
      if (
        elementItemImageList.length > 0 &&
        ChatPortrait.settings.portraitSizeItem !== 36 &&
        ChatPortrait.settings.portraitSizeItem > 0
      ) {
        for (let i = 0; i < elementItemImageList.length; i++) {
          const elementItemImage = elementItemImageList[i];
          if (!elementItemImage) {
            continue;
          }
          const size = ChatPortrait.settings.portraitSizeItem;
          if (size && size > 0) {
            elementItemImage.width = size;
            elementItemImage.height = size;
          }
          if (!elementItemImage.classList.contains(`chat-portrait-message-portrait-${gameSystemId}`)) {
            elementItemImage.classList.add(`chat-portrait-message-portrait-${gameSystemId}`);
          }
        }
      }
      // Update hide info about the weapon
      //   if (ChatPortrait.shouldOverrideMessageUnknown(messageData)) {
      //     for (let i = 0; i < elementItemImageList.length; i++) {
      //       const elementItemImage = elementItemImageList[i];
      //       if (!elementItemImage) {
      //         continue;
      //       }
      //       elementItemImage.src = ChatPortrait.settings.displayUnknownPlaceHolderItemIcon; //`modules/${MODULE_ID}/assets/inv-unidentified.png`;
      //       const size = ChatPortrait.settings.portraitSizeItem;
      //       if (size && size > 0) {
      //         elementItemImage.width = size;
      //         elementItemImage.height = size;
      //       }
      //       if (!elementItemImage.classList.contains(`chat-portrait-message-portrait-${gameSystemId}`)) {
      //         elementItemImage.classList.add(`chat-portrait-message-portrait-${gameSystemId}`);
      //       }
      //     }
      //
      //     for (let i = 0; i < elementItemNameList.length; i++) {
      //       const elementItemName = elementItemNameList[i];
      //       elementItemName.innerText = ChatPortrait.settings.displayUnknownPlaceHolderItemName; //'Unknown Weapon';
      //     }
      //     for (let i = 0; i < elementItemContentList.length; i++) {
      //       const elementItemContent = elementItemContentList[i];
      //       elementItemContent.innerText = ChatPortrait.settings.displayUnknownPlaceHolderItemName; //'Unknown Weapon';
      //     }
      //   }
      // Check for Ability/Skills/Tools/Saving Throw for avoid the double portrait
      if (elementItemNameList.length > 0) {
        for (let i = 0; i < elementItemNameList.length; i++) {
          const elementItemName = elementItemNameList[i];
          if (elementItemName) {
            if (!elementItemName.classList.contains(`chat-portrait-text-size-name-${gameSystemId}`)) {
              elementItemName.classList.add(`chat-portrait-text-size-name-${gameSystemId}`);
            }
            let value = "";
            let images = { iconMainReplacer: "", iconsDamageType: [] };
            if (ChatPortrait.useImageReplacer(html)) {
              images = ChatPortrait.getImagesReplacerAsset(
                imageReplacerToUse,
                elementItemName.innerText,
                elementItemContentList[i],
              );
              if (images && images.iconMainReplacer) {
                value = images.iconMainReplacer;
              }
            }
            if (value) {
              if (elementItemImageList.length > 0) {
                const elementItemImage = elementItemImageList[i];
                if (!elementItemImage) {
                  continue;
                }
                const size = ChatPortrait.settings.portraitSizeItem;
                if (size && size > 0) {
                  elementItemImage.width = size;
                  elementItemImage.height = size;
                }
                // Just ignore if a image is provided
                //if(!elementItemImage.src || elementItemImage.src?.includes(CHAT_PORTRAIT_DEF_TOKEN_IMG_NAME)){
                if (value.length > 0 && !doNotImageReplacer) {
                  elementItemImage.src = value;
                }
                //}
                if (elementItemImage.classList.contains(`chat-portrait-message-portrait-${gameSystemId}`)) {
                  elementItemImage.classList.remove(`chat-portrait-message-portrait-${gameSystemId}`);
                }
                if (!doNotImageReplacer && !doNotPrependImage && !elementItemImage.src.endsWith("/game")) {
                  if (
                    // PATCH FOR MONK JOURNAL https://github.com/p4535992/foundryvtt-chat-portrait/issues/16
                    !elementItemImage.classList.contains(`chat-actor-icon`) &&
                    // PATCH FOR PF2E DAMAGE https://github.com/p4535992/foundryvtt-chat-portrait/issues/15
                    !(game.system.id === "pf2e" && messageContent.querySelectorAll(".damage-application")?.length > 0)
                  ) {
                    elementItemImage.classList.add(`chat-portrait-image-size-name-${gameSystemId}`);
                    elementItemName.prepend(elementItemImage);
                  }
                }
                // DAMAGE TYPES
                if (images && images.iconsDamageType.length > 0 && ChatPortrait.settings.useImageReplacerDamageType) {
                  const elementItemContainerDamageTypes = document.createElement("div");
                  for (const itemImage of images.iconsDamageType) {
                    const elementItemImage2 = document.createElement("img");
                    const size = ChatPortrait.settings.portraitSizeItem;
                    if (size && size > 0) {
                      elementItemImage2.width = size;
                      elementItemImage2.height = size;
                    }
                    // Just ignore if a image is provided
                    if (itemImage.length > 0) {
                      elementItemImage2.src = itemImage; //images[1];
                    }
                    if (!elementItemImage2.classList.contains(`chat-portrait-message-portrait-${gameSystemId}`)) {
                      elementItemImage2.classList.add(`chat-portrait-message-portrait-${gameSystemId}`);
                    }
                    elementItemContainerDamageTypes.appendChild(elementItemImage2);
                  }
                  // https://developer.mozilla.org/en-US/docs/Web/API/Node/insertBefore
                  // If elementItemText does not have a next sibling, then it must be the last child — elementItemText.nextSibling returns null,
                  // and elementItemContainerDamageTypes is inserted at the end of the child node list (immediately after elementItemText).
                  elementItemName.parentNode?.insertBefore(
                    elementItemContainerDamageTypes,
                    elementItemName.nextSibling,
                  );
                }
              } else {
                if (ChatPortrait.useImageReplacer(html)) {
                  const elementItemImage = document.createElement("img");
                  const size = ChatPortrait.settings.portraitSizeItem;
                  if (size && size > 0) {
                    elementItemImage.width = size;
                    elementItemImage.height = size;
                  }
                  // Just ignore if a image is provided
                  //if(!elementItemImage.src || elementItemImage.src?.includes(CHAT_PORTRAIT_DEF_TOKEN_IMG_NAME)){
                  if (value.length > 0 && !doNotImageReplacer) {
                    elementItemImage.src = value;
                  }
                  //}
                  if (elementItemImage.classList.contains(`chat-portrait-message-portrait-${gameSystemId}`)) {
                    elementItemImage.classList.remove(`chat-portrait-message-portrait-${gameSystemId}`);
                  }
                  if (!doNotImageReplacer && !doNotPrependImage && !elementItemImage.src.endsWith("/game")) {
                    if (
                      // PATCH FOR MONK JOURNAL https://github.com/p4535992/foundryvtt-chat-portrait/issues/16
                      !elementItemImage.classList.contains(`chat-actor-icon`) &&
                      // PATCH FOR PF2E DAMAGE https://github.com/p4535992/foundryvtt-chat-portrait/issues/15
                      !(game.system.id === "pf2e" && messageContent.querySelectorAll(".damage-application")?.length > 0)
                    ) {
                      elementItemImage.classList.add(`chat-portrait-image-size-name-${gameSystemId}`);
                      elementItemName.prepend(elementItemImage);
                    }
                  }
                  // DAMAGE TYPES
                  if (images && images.iconsDamageType.length > 0 && ChatPortrait.settings.useImageReplacerDamageType) {
                    const elementItemContainerDamageTypes = document.createElement("div");
                    for (const itemImage of images.iconsDamageType) {
                      const elementItemImage2 = document.createElement("img");
                      const size = ChatPortrait.settings.portraitSizeItem;
                      if (size && size > 0) {
                        elementItemImage2.width = size;
                        elementItemImage2.height = size;
                      }
                      // Just ignore if a image is provided
                      if (itemImage.length > 0) {
                        elementItemImage2.src = itemImage; //images[1];
                      }
                      if (!elementItemImage2.classList.contains(`chat-portrait-message-portrait-${gameSystemId}`)) {
                        elementItemImage2.classList.add(`chat-portrait-message-portrait-${gameSystemId}`);
                      }
                      elementItemContainerDamageTypes.appendChild(elementItemImage2);
                    }
                    // https://developer.mozilla.org/en-US/docs/Web/API/Node/insertBefore
                    // If elementItemText does not have a next sibling, then it must be the last child — elementItemText.nextSibling returns null,
                    // and elementItemContainerDamageTypes is inserted at the end of the child node list (immediately after elementItemText).
                    elementItemName.parentNode?.insertBefore(
                      elementItemContainerDamageTypes,
                      elementItemName.nextSibling,
                    );
                  }
                }
              }
            } else {
              if (elementItemImageList.length > 0) {
                const elementItemImage = elementItemImageList[i];
                if (!elementItemImage) {
                  continue;
                }
                const size = ChatPortrait.settings.portraitSizeItem;
                if (size && size > 0) {
                  elementItemImage.width = size;
                  elementItemImage.height = size;
                }
                if (!elementItemImage.src || elementItemImage.src?.includes(CONSTANTS.DEF_TOKEN_IMG_NAME)) {
                  // TODO DA RIVEDERE
                  elementItemImage.src = "";
                  if (messageHtmlContent) {
                    // PATCH MODULE MERCHANT SHEET
                    const itemName = messageHtmlContent.querySelector(".item-name")?.textContent ?? "";
                    if (itemName) {
                      const actorIdMerchant = messageHtmlContent.getAttribute("data-actor-id");
                      let item;
                      if (actorIdMerchant) {
                        item = game.actors?.get(actorIdMerchant)?.items?.find((myItem) => {
                          return myItem.name === itemName;
                        });
                      } else {
                        item = game.items?.find((myItem) => {
                          return myItem.name === itemName;
                        });
                      }
                      if (item?.img) {
                        elementItemImage.src = item.img;
                      }
                      if (!elementItemImage.src || elementItemImage.src?.includes(CONSTANTS.DEF_TOKEN_IMG_NAME)) {
                        elementItemImage.src = "";
                      }
                    }
                  }
                }
                if (elementItemImage.classList.contains(`chat-portrait-message-portrait-${gameSystemId}`)) {
                  elementItemImage.classList.remove(`chat-portrait-message-portrait-${gameSystemId}`);
                }
                if (!doNotImageReplacer && !doNotPrependImage && !elementItemImage.src.endsWith("/game")) {
                  if (
                    // PATCH FOR MONK JOURNAL https://github.com/p4535992/foundryvtt-chat-portrait/issues/16
                    !elementItemImage.classList.contains(`chat-actor-icon`) &&
                    // PATCH FOR PF2E DAMAGE https://github.com/p4535992/foundryvtt-chat-portrait/issues/15
                    !(game.system.id === "pf2e" && messageContent.querySelectorAll(".damage-application")?.length > 0)
                  ) {
                    elementItemImage.classList.add(`chat-portrait-image-size-name-${gameSystemId}`);
                    elementItemName.prepend(elementItemImage);
                  }
                }
                // DAMAGE TYPES
                if (images && images.iconsDamageType.length > 0 && ChatPortrait.settings.useImageReplacerDamageType) {
                  const elementItemContainerDamageTypes = document.createElement("div");
                  for (const itemImage of images.iconsDamageType) {
                    const elementItemImage2 = document.createElement("img");
                    const size = ChatPortrait.settings.portraitSizeItem;
                    if (size && size > 0) {
                      elementItemImage2.width = size;
                      elementItemImage2.height = size;
                    }
                    // Just ignore if a image is provided
                    if (itemImage.length > 0) {
                      elementItemImage2.src = itemImage; //images[1];
                    }
                    if (!elementItemImage2.classList.contains(`chat-portrait-message-portrait-${gameSystemId}`)) {
                      elementItemImage2.classList.add(`chat-portrait-message-portrait-${gameSystemId}`);
                    }
                    elementItemContainerDamageTypes.appendChild(elementItemImage2);
                  }
                  // https://developer.mozilla.org/en-US/docs/Web/API/Node/insertBefore
                  // If elementItemText does not have a next sibling, then it must be the last child — elementItemText.nextSibling returns null,
                  // and elementItemContainerDamageTypes is inserted at the end of the child node list (immediately after elementItemText).
                  elementItemName.parentNode?.insertBefore(
                    elementItemContainerDamageTypes,
                    elementItemName.nextSibling,
                  );
                }
              } else {
                if (ChatPortrait.useImageReplacer(html)) {
                  const elementItemImage = document.createElement("img");
                  const size = ChatPortrait.settings.portraitSizeItem;
                  if (size && size > 0) {
                    elementItemImage.width = size;
                    elementItemImage.height = size;
                  }
                  if (
                    !doNotImageReplacer &&
                    (!elementItemImage.src || elementItemImage.src?.includes(CONSTANTS.DEF_TOKEN_IMG_NAME))
                  ) {
                    // TODO DA RIVEDERE
                    elementItemImage.src = "";
                    if (messageHtmlContent) {
                      // PATCH MODULE MERCHANT SHEET
                      const itemName = messageHtmlContent.querySelector(".item-name")?.textContent ?? "";
                      if (itemName) {
                        const actorIdMerchant = messageHtmlContent.getAttribute("data-actor-id");
                        let item;
                        if (actorIdMerchant) {
                          item = game.actors?.get(actorIdMerchant)?.items?.find((myItem) => {
                            return myItem.name === itemName;
                          });
                        } else {
                          item = game.items?.find((myItem) => {
                            return myItem.name === itemName;
                          });
                        }
                        if (item?.img) {
                          elementItemImage.src = item.img;
                        }
                        if (!elementItemImage.src || elementItemImage.src?.includes(CONSTANTS.DEF_TOKEN_IMG_NAME)) {
                          elementItemImage.src = "";
                        }
                      }
                    }
                  }
                  if (elementItemImage.classList.contains(`chat-portrait-message-portrait-${gameSystemId}`)) {
                    elementItemImage.classList.remove(`chat-portrait-message-portrait-${gameSystemId}`);
                  }
                  if (!doNotImageReplacer && !doNotPrependImage && !elementItemImage.src.endsWith("/game")) {
                    if (
                      // PATCH FOR MONK JOURNAL https://github.com/p4535992/foundryvtt-chat-portrait/issues/16
                      !elementItemImage.classList.contains(`chat-actor-icon`) &&
                      // PATCH FOR PF2E DAMAGE https://github.com/p4535992/foundryvtt-chat-portrait/issues/15
                      !(game.system.id === "pf2e" && messageContent.querySelectorAll(".damage-application")?.length > 0)
                    ) {
                      elementItemImage.classList.add(`chat-portrait-image-size-name-${gameSystemId}`);
                      elementItemName.prepend(elementItemImage);
                    }
                  }
                  // DAMAGE TYPES
                  if (images && images.iconsDamageType.length > 0 && ChatPortrait.settings.useImageReplacerDamageType) {
                    const elementItemContainerDamageTypes = document.createElement("div");
                    for (const itemImage of images.iconsDamageType) {
                      const elementItemImage2 = document.createElement("img");
                      const size = ChatPortrait.settings.portraitSizeItem;
                      if (size && size > 0) {
                        elementItemImage2.width = size;
                        elementItemImage2.height = size;
                      }
                      // Just ignore if a image is provided
                      if (itemImage.length > 0) {
                        elementItemImage2.src = itemImage; //images[1];
                      }
                      if (!elementItemImage2.classList.contains(`chat-portrait-message-portrait-${gameSystemId}`)) {
                        elementItemImage2.classList.add(`chat-portrait-message-portrait-${gameSystemId}`);
                      }
                      elementItemContainerDamageTypes.appendChild(elementItemImage2);
                    }
                    // https://developer.mozilla.org/en-US/docs/Web/API/Node/insertBefore
                    // If elementItemText does not have a next sibling, then it must be the last child — elementItemText.nextSibling returns null,
                    // and elementItemContainerDamageTypes is inserted at the end of the child node list (immediately after elementItemText).
                    elementItemName.parentNode?.insertBefore(
                      elementItemContainerDamageTypes,
                      elementItemName.nextSibling,
                    );
                  }
                }
              }
            }
          }
        }
      } else {
        for (let i = 0; i < elementItemTextList.length; i++) {
          const elementItemText = elementItemTextList[i];
          if (!elementItemText.classList.contains(`chat-portrait-text-size-name-${gameSystemId}`)) {
            elementItemText.classList.add(`chat-portrait-text-size-name-${gameSystemId}`);
          }
          let value = "";
          let images = { iconMainReplacer: "", iconsDamageType: [] };
          if (ChatPortrait.useImageReplacer(html)) {
            images = ChatPortrait.getImagesReplacerAsset(
              imageReplacerToUse,
              elementItemText.innerText,
              elementItemContentList[i],
            );
            if (images && images.iconMainReplacer) {
              value = images.iconMainReplacer;
            }
          }
          if (value) {
            if (elementItemImageList.length > 0) {
              const elementItemImage = elementItemImageList[i];
              if (!elementItemImage) {
                continue;
              }
              const size = ChatPortrait.settings.portraitSizeItem;
              if (size && size > 0) {
                elementItemImage.width = size;
                elementItemImage.height = size;
              }
              // Just ignore if a image is provided
              //if(!elementItemImage.src || elementItemImage.src?.includes(CHAT_PORTRAIT_DEF_TOKEN_IMG_NAME)){
              if (value.length > 0 && !doNotImageReplacer) {
                elementItemImage.src = value;
              }
              //}
              if (elementItemImage.classList.contains(`chat-portrait-message-portrait-${gameSystemId}`)) {
                elementItemImage.classList.remove(`chat-portrait-message-portrait-${gameSystemId}`);
              }
              if (!doNotImageReplacer && !doNotPrependImage && !elementItemImage.src.endsWith("/game")) {
                if (
                  // PATCH FOR MONK JOURNAL https://github.com/p4535992/foundryvtt-chat-portrait/issues/16
                  !elementItemImage.classList.contains(`chat-actor-icon`) &&
                  // PATCH FOR PF2E DAMAGE https://github.com/p4535992/foundryvtt-chat-portrait/issues/15
                  !(game.system.id === "pf2e" && messageContent.querySelectorAll(".damage-application")?.length > 0)
                ) {
                  elementItemImage.classList.add(`chat-portrait-image-size-name-${gameSystemId}`);
                  elementItemText.prepend(elementItemImage);
                }
              }
              // DAMAGE TYPES
              if (images && images.iconsDamageType.length > 0 && ChatPortrait.settings.useImageReplacerDamageType) {
                const elementItemContainerDamageTypes = document.createElement("div");
                for (const itemImage of images.iconsDamageType) {
                  const elementItemImage2 = document.createElement("img");
                  const size = ChatPortrait.settings.portraitSizeItem;
                  if (size && size > 0) {
                    elementItemImage2.width = size;
                    elementItemImage2.height = size;
                  }
                  // Just ignore if a image is provided
                  if (itemImage.length > 0) {
                    elementItemImage2.src = itemImage; //images[1];
                  }
                  if (!elementItemImage2.classList.contains(`chat-portrait-message-portrait-${gameSystemId}`)) {
                    elementItemImage2.classList.add(`chat-portrait-message-portrait-${gameSystemId}`);
                  }
                  elementItemContainerDamageTypes.appendChild(elementItemImage2);
                }
                // https://developer.mozilla.org/en-US/docs/Web/API/Node/insertBefore
                // If elementItemText does not have a next sibling, then it must be the last child — elementItemText.nextSibling returns null,
                // and elementItemContainerDamageTypes is inserted at the end of the child node list (immediately after elementItemText).
                elementItemText.parentNode?.insertBefore(elementItemContainerDamageTypes, elementItemText.nextSibling);
              }
            } else {
              if (ChatPortrait.useImageReplacer(html)) {
                const elementItemImage = document.createElement("img");
                const size = ChatPortrait.settings.portraitSizeItem;
                if (size && size > 0) {
                  elementItemImage.width = size;
                  elementItemImage.height = size;
                }
                // Just ignore if a image is provided
                //if(!elementItemImage.src || elementItemImage.src?.includes(CHAT_PORTRAIT_DEF_TOKEN_IMG_NAME)){
                if (value.length > 0 && !doNotImageReplacer) {
                  elementItemImage.src = value;
                }
                //}
                if (elementItemImage.classList.contains(`chat-portrait-message-portrait-${gameSystemId}`)) {
                  elementItemImage.classList.remove(`chat-portrait-message-portrait-${gameSystemId}`);
                }
                if (!doNotImageReplacer && !doNotPrependImage && !elementItemImage.src.endsWith("/game")) {
                  if (
                    // PATCH FOR MONK JOURNAL https://github.com/p4535992/foundryvtt-chat-portrait/issues/16
                    !elementItemImage.classList.contains(`chat-actor-icon`) &&
                    // PATCH FOR PF2E DAMAGE https://github.com/p4535992/foundryvtt-chat-portrait/issues/15
                    !(game.system.id === "pf2e" && messageContent.querySelectorAll(".damage-application")?.length > 0)
                  ) {
                    elementItemImage.classList.add(`chat-portrait-image-size-name-${gameSystemId}`);
                    elementItemText.prepend(elementItemImage);
                  }
                }
                // DAMAGE TYPES
                if (images && images.iconsDamageType.length > 0 && ChatPortrait.settings.useImageReplacerDamageType) {
                  const elementItemContainerDamageTypes = document.createElement("div");
                  for (const itemImage of images.iconsDamageType) {
                    const elementItemImage2 = document.createElement("img");
                    const size = ChatPortrait.settings.portraitSizeItem;
                    if (size && size > 0) {
                      elementItemImage2.width = size;
                      elementItemImage2.height = size;
                    }
                    // Just ignore if a image is provided
                    if (itemImage.length > 0) {
                      elementItemImage2.src = itemImage; //images[1];
                    }
                    if (!elementItemImage2.classList.contains(`chat-portrait-message-portrait-${gameSystemId}`)) {
                      elementItemImage2.classList.add(`chat-portrait-message-portrait-${gameSystemId}`);
                    }
                    elementItemContainerDamageTypes.appendChild(elementItemImage2);
                  }
                  // https://developer.mozilla.org/en-US/docs/Web/API/Node/insertBefore
                  // If elementItemText does not have a next sibling, then it must be the last child — elementItemText.nextSibling returns null,
                  // and elementItemContainerDamageTypes is inserted at the end of the child node list (immediately after elementItemText).
                  elementItemText.parentNode?.insertBefore(
                    elementItemContainerDamageTypes,
                    elementItemText.nextSibling,
                  );
                }
              }
            }
          } else {
            // Issue #52: without a replacer image the content images must stay where the system
            // put them, otherwise a message that draws its own cards loses its layout and size.
          }
          //   if (ChatPortrait.shouldOverrideMessageUnknown(messageData)) {
          //     elementItemText.innerText = ChatPortrait.settings.displayUnknownPlaceHolderItemName;
          //   }
        }
      }
      ChatPortrait.setCustomStylingText(html, messageData, authorColor, gameSystemId);
      ChatPortrait.setChatMessageBackground(html, messageData, authorColor);
      ChatPortrait.setChatMessageBorder(html, messageData, authorColor);
      // Final settings
      if (ChatPortrait.settings.displayPlayerName) {
        ChatPortrait.appendPlayerName(headerTextElement3, messageSender, speaker.author, gameSystemId);
        // ChatPortrait.appendPlayerName(headerTextElement, messageSender, speaker.author, gameSystemId);
      }
      if (ChatPortrait.settings.displayMessageTag) {
        ChatPortrait.injectMessageTag(html, messageData, headerTextElement3, gameSystemId);
        // ChatPortrait.injectMessageTag(html, messageData, headerTextElement, gameSystemId);
        ChatPortrait.injectWhisperParticipants(html, messageData, gameSystemId);
      }
      ChatLink.prepareEvent(chatMessage, html, speakerInfo, gameSystemId);
      return html;
    });
  }
  /**
   * Load the appropriate actor image path for a given message, leveraging token or actor or actor search.
   * @param {{scene?: string, actor?: string, token?: string, alias?: string, message?: object, document?: object}} speakerInfo The speaker context of the message.
   * @returns {string | undefined} The resolved image path.
   */
  static loadImagePathForChatMessage(speakerInfo) {
    const message = speakerInfo.message
      ? speakerInfo.message
      : speakerInfo.document
        ? speakerInfo.document
        : speakerInfo;
    const speaker = message.speaker ? message.speaker : speakerInfo;
    const isOOC = ChatPortrait.getMessageTypeVisible(speakerInfo) === CONST.CHAT_MESSAGE_STYLES.OOC;
    const imgFinal = CONSTANTS.DEF_TOKEN_IMG_PATH;
    const flaggedPreChatSrc = message.flags?.[CONSTANTS.MODULE_ID]?.src;
    if (flaggedPreChatSrc) {
      if (message.author && isOOC) {
        const imgAvatar = ChatPortrait.getUserAvatarImageFromChatMessage(message);
        if (imgAvatar && !imgAvatar.includes(CONSTANTS.DEF_TOKEN_IMG_NAME)) {
          return imgAvatar;
        } else {
          logger.warn(
            `No specific avatar player image found it for player "'${ChatPortrait.getUserNameFromChatMessage(
              message,
            )}'"`,
          );
          return imgAvatar ? imgAvatar : imgFinal;
        }
      } else {
        return flaggedPreChatSrc;
      }
    }
    if (
      !ChatPortrait.settings.disablePortraitForAliasGmMessage &&
      ChatPortrait.settings.setUpPortraitForAliasGmMessage?.length > 0
    ) {
      const userByAlias = game.users?.find((u) => {
        return (speakerInfo.alias === u.name || speakerInfo.author?.name === u.name) && u?.isGM;
      });
      if (userByAlias) {
        return ChatPortrait.settings.setUpPortraitForAliasGmMessage;
      }
    }
    if (message.author && isOOC) {
      const imgAvatar = ChatPortrait.getUserAvatarImageFromChatMessage(message);
      if (imgAvatar && !imgAvatar.includes(CONSTANTS.DEF_TOKEN_IMG_NAME)) {
        return imgAvatar;
      } else {
        logger.warn(
          'No specific avatar player image found it for player "' +
            ChatPortrait.getUserNameFromChatMessage(message) +
            '"',
        );
        return imgAvatar ? imgAvatar : imgFinal;
      }
    }
    if (speaker) {
      // CASE 1
      if ((!speaker.token && !speaker.actor) || ChatPortrait.settings.useAvatarImage) {
        if (message.author && ChatPortrait.settings.useAvatarImage && !ChatPortrait.isSpeakerGM(message)) {
          const imgAvatar = ChatPortrait.getUserAvatarImageFromChatMessage(message);
          if (imgAvatar && !imgAvatar.includes(CONSTANTS.DEF_TOKEN_IMG_NAME)) {
            return imgAvatar;
          } else {
            logger.warn(
              'No specific avatar player image found it for player "' +
                ChatPortrait.getUserNameFromChatMessage(message) +
                '"',
            );
            return imgAvatar ? imgAvatar : imgFinal;
          }
        } else if (!speaker.token && !speaker.actor) {
          if (message.author && ChatPortrait.settings.useAvatarImage) {
            const imgAvatar = ChatPortrait.getUserAvatarImageFromChatMessage(message);
            if (imgAvatar && !imgAvatar.includes(CONSTANTS.DEF_TOKEN_IMG_NAME)) {
              return imgAvatar;
            } else {
              // This is just a partial solution....
              // const currentToken:Token = ChatPortrait.getFirstPlayerToken();
              // if(currentToken){
              //   speaker.token = currentToken;
              //   return currentToken.document.texture.src;
              // }else{
              //logger.warn("No specific avatar player image found it for player '"+ChatPortrait.getUserName(message)+"'");
              //return imgAvatar ? imgAvatar : imgFinal;
              // }
            }
          } else {
            // Issue #48: the author avatar is the fallback of a speaker without a token or an actor.
            const imgAvatar = ChatPortrait.getUserAvatarImageFromChatMessage(message);
            if (imgAvatar && !imgAvatar.includes(CONSTANTS.DEF_TOKEN_IMG_NAME)) {
              return imgAvatar;
            }
            return imgFinal;
          }
        }
      }
      // It's a chat message associated with an actor
      let useTokenImage = ChatPortrait.settings.useTokenImage;
      const actor = ChatPortrait.getActorFromSpeaker(speaker);
      const doNotUseTokenImageWithSpecificType = ChatPortrait.settings.doNotUseTokenImageWithSpecificType
        ? String(ChatPortrait.settings.doNotUseTokenImageWithSpecificType).split(",")
        : [];
      if (doNotUseTokenImageWithSpecificType.length > 0 && doNotUseTokenImageWithSpecificType.includes(actor?.type)) {
        useTokenImage = false;
      }
      // Make sense only for player and for non GM
      if (actor?.type === "character" && ChatPortrait.settings.useAvatarImage && !ChatPortrait.isSpeakerGM(message)) {
        const imgAvatar = ChatPortrait.getUserAvatarImageFromChatMessage(message);
        if (imgAvatar && !imgAvatar.includes(CONSTANTS.DEF_TOKEN_IMG_NAME)) {
          return imgAvatar;
        } else {
          //logger.warn("No specific avatar player image found it for player '"+ChatPortrait.getUserName(message)+"'");
        }
      }
      // let tokenDocument: TokenDocument;
      let tokenDocumentData;
      if (speaker.token) {
        let tokenDocument = ChatPortrait.getTokenFromSpeaker(speaker);
        // THIS PIECE OF CODE IS PROBABLY NOT NECESSARY ANYMORE ??
        if (!tokenDocument) {
          try {
            tokenDocument = canvas?.tokens?.getDocuments().find((token) => token.id === speaker.token);
            //token = canvas?.tokens?.getDocuments().find(speaker.token);
          } catch {
            // Do nothing
          }
          if (!tokenDocument) {
            tokenDocumentData = game.scenes?.get(speaker.scene)?.tokens?.find((t) => t.id === speaker.token); // Deprecated on 0.8.6
          } else {
            tokenDocumentData = tokenDocument;
          }
        } else {
          tokenDocumentData = tokenDocument;
        }
        let imgToken = "";
        if (tokenDocumentData) {
          if (useTokenImage) {
            //
            if (tokenDocumentData?.randomImg) {
              //
              if (tokenDocumentData?.texture?.src) {
                //
                imgToken = tokenDocumentData.texture.src;
              } else {
                // particolar case...
                imgToken = CONSTANTS.DEF_TOKEN_IMG_PATH;
              }
            }
            //
            if (tokenDocumentData?.texture?.src) {
              //
              imgToken = tokenDocumentData.texture.src;
            }
            //
            if ((!imgToken || ChatPortrait.isWildcardImage(imgToken)) && tokenDocumentData?.img) {
              //
              imgToken = tokenDocumentData?.texture.src;
            }
          } else {
            //
            if (tokenDocumentData?.delta?.img) {
              //
              imgToken = tokenDocumentData.delta.img;
            }
            if (
              (!imgToken || ChatPortrait.isWildcardImage(imgToken)) &&
              //
              tokenDocumentData?.delta?.img
            ) {
              //
              imgToken = tokenDocumentData?.delta.img;
            }
            //
            if (tokenDocumentData?.actor?.img) {
              //
              imgToken = tokenDocumentData.actor.img;
            }
            if (
              (!imgToken || ChatPortrait.isWildcardImage(imgToken)) &&
              //
              tokenDocumentData?.actor?.img
            ) {
              //
              imgToken = tokenDocumentData?.actor.img;
            }
          }
          // if((!imgToken || ChatPortrait.isWildcardImage(imgToken)) || imgToken.includes(CHAT_PORTRAIT_DEF_TOKEN_IMG_NAME)){
          //return useTokenImage ? <string>actor?.token.texture.src : <string>actor?.token?.texture.src; // actor?.img; // Deprecated on 0.8.6
          //return useTokenImage ? actor?.token?.texture.src; : actor.img; // actor?.img; // Deprecated on 0.8.6
          //}
          if (imgToken && !ChatPortrait.isWildcardImage(imgToken) && !imgToken.includes(CONSTANTS.DEF_TOKEN_IMG_NAME)) {
            return imgToken;
          }
        }
      }
      let imgActor = "";
      if (actor) {
        if ((!imgActor || imgActor.includes(CONSTANTS.DEF_TOKEN_IMG_NAME)) && useTokenImage) {
          // Foundry 14 removed the deprecated actor.token accessor: the prototype token carries the art.
          imgActor = actor?.prototypeToken?.texture?.src;
          if (imgActor && ChatPortrait.isWildcardImage(imgActor)) {
            imgActor = "";
          }
        }
        if ((!imgActor || imgActor.includes(CONSTANTS.DEF_TOKEN_IMG_NAME)) && useTokenImage) {
          //
          imgActor = actor?.prototypeToken?.texture?.src;
          if (imgActor && ChatPortrait.isWildcardImage(imgActor)) {
            imgActor = "";
          }
        }
        if (!imgActor || imgActor.includes(CONSTANTS.DEF_TOKEN_IMG_NAME)) {
          imgActor = actor.img;
        }
        if (imgActor && !imgActor.includes(CONSTANTS.DEF_TOKEN_IMG_NAME)) {
          return imgActor;
        }
      }
      const imgAvatar = ChatPortrait.getUserAvatarImageFromChatMessage(message);
      // if (isMonkTokenBarXP(html)) {
      //   return imgAvatar;
      // } else {
      if (imgAvatar && !imgAvatar.includes(CONSTANTS.DEF_TOKEN_IMG_NAME)) {
        return imgAvatar;
      } else {
        //logger.warn("No specific avatar player image found it for player '"+ChatPortrait.getUserName(message)+"'");
        return imgAvatar ? imgAvatar : CONSTANTS.INV_UNIDENTIFIED_BOOK;
      }
      // }
      //return  useTokenImage ? <string>actor?.token.texture.src : <string>actor?.img;
      //return useTokenImage ? actor?.token?.texture.src : actor.img;
    } else if (message && message.author) {
      // CASE 2
      const imgAvatar = ChatPortrait.getUserAvatarImageFromChatMessage(message);
      if (imgAvatar && !imgAvatar.includes(CONSTANTS.DEF_TOKEN_IMG_NAME)) {
        return imgAvatar;
      } else {
        logger.warn(
          "No specific avatar player image found it for player '" +
            ChatPortrait.getUserNameFromChatMessage(message) +
            "'",
        );
        return imgAvatar ? imgAvatar : imgFinal;
      }
    } else {
      // CASE 3
      return imgFinal;
    }
  }
  /**
   * Generate portrait HTML Image Element to insert into chat messages.
   * @param  {string} imgPath
   * @returns {Promise<HTMLImageElement | HTMLVideoElement | undefined>}
   */
  static async generatePortraitImageElement(imgPath, gameSystemId) {
    if (!imgPath) {
      return;
    }
    const img = document.createElement("img");
    img.src = "";
    const size = ChatPortrait.settings.portraitSize;
    // Support for video or webm file
    //let thumb = diff.img;
    //if (VideoHelper.hasVideoExtension(diff.img))
    //    thumb = await foundry.helpers.media.ImageHelper.createThumbnail(diff.img, { width: 48, height: 48 });
    //let thumb = CONSTANTS.DEF_TOKEN_IMG_PATH;
    if (imgPath.includes(".webm") || ChatPortrait.isVideo(imgPath)) {
      try {
        const video = ChatPortrait.createVideoElement(imgPath);
        if (!video) {
          const imgThumb =
            size && size > 0
              ? await foundry.helpers.media.ImageHelper.createThumbnail(imgPath, { width: size, height: size })
              : await foundry.helpers.media.ImageHelper.createThumbnail(imgPath);
          if (imgPath.includes(".webm")) {
            img.src = imgThumb.thumb;
            // If a url we need these anyway
            if (size && size > 0) {
              img.width = size;
              img.height = size;
            }
          } else {
            img.src = imgThumb.src;
            if (size && size > 0) {
              // If a url we need these anyway
              img.width = size;
              img.height = size;
            }
          }
        } else {
          // If a url we need these anyway
          if (size && size > 0) {
            video.width = size;
            video.height = size;
          }
          if (!video.classList.contains(`chat-portrait-message-portrait-${gameSystemId}`)) {
            video.classList.add(`chat-portrait-message-portrait-${gameSystemId}`);
          }
          return video;
        }
      } catch {
        img.src = imgPath;
        if (size && size > 0) {
          img.width = size;
          img.height = size;
        }
      }
    } else {
      img.src = imgPath;
      if (size && size > 0) {
        img.width = size;
        img.height = size;
      }
    }
    if (!img.classList.contains(`chat-portrait-message-portrait-${gameSystemId}`)) {
      img.classList.add(`chat-portrait-message-portrait-${gameSystemId}`);
    }
    return img;
  }
  /**
   * Set portrait image border shape
   * @param  {HTMLImageElement} img
   * @param  {string} authorColor
   */
  static setImageBorder(img, authorColor) {
    const borderShape = ChatPortrait.settings.borderShape;
    const borderWidth = ChatPortrait.settings.borderWidth;
    const borderColor = ChatPortrait.settings.useUserColorAsBorderColor
      ? authorColor
      : ChatPortrait.settings.borderColor;
    switch (borderShape) {
      case "square":
        img.style.border = `${borderWidth}px solid ${borderColor}`;
        break;
      case "circle":
        img.style.border = `${borderWidth}px solid ${borderColor}`;
        img.style.borderRadius = "50%";
        break;
      case "none":
        img.style.border = "none";
        break;
    }
  }
  /**
   * Apply the configured custom CSS text and image styling to the decorated elements of a message.
   * @param {HTMLElement} html The rendered chat message element.
   * @param {object} _messageData Unused message context, kept for signature compatibility.
   * @param {string} _authorColor Unused author color, kept for signature compatibility.
   * @param {string} gameSystemId The active game system identifier.
   * @returns {void}
   */
  static setCustomStylingText(html, _messageData, _authorColor, gameSystemId) {
    const elementItemTextList = html.querySelectorAll(`.chat-portrait-text-size-name-${gameSystemId}`);
    for (let i = 0; i < elementItemTextList.length; i++) {
      const elementItemText = elementItemTextList[i];
      if (elementItemText) {
        if (ChatPortrait.settings.customStylingMessageText) {
          elementItemText.style.cssText = ChatPortrait.settings.customStylingMessageText;
        }
        // else if (game.settings.get(CONSTANTS.MODULE_ID, 'customStylingMessageSystem')) {
        //   if (!elementItemText.classList.contains(`chat-portrait-system-${gameSystemId}`)) {
        //     elementItemText.classList.add(`chat-portrait-system-${gameSystemId}`);
        //   }
        // }
        // You need this anyway
        //elementItemText.style.display = 'flex';
      }
    }
    const elementItemImageList = html.querySelectorAll(`.chat-portrait-image-size-name-${gameSystemId}`);
    for (let i = 0; i < elementItemImageList.length; i++) {
      const elementItemImage = elementItemImageList[i];
      if (elementItemImage) {
        if (ChatPortrait.settings.customStylingMessageImage) {
          elementItemImage.style.cssText = ChatPortrait.settings.customStylingMessageImage;
        }
        // else if (game.settings.get(CONSTANTS.MODULE_ID, 'customStylingMessageSystem')) {
        //   if (!elementItemImage.classList.contains(`chat-portrait-system-${gameSystemId}`)) {
        //     elementItemImage.classList.add(`chat-portrait-system-${gameSystemId}`);
        //   }
        // }
      }
    }
  }
  /**
   * Set the background color of the entire message to be the color for the author.
   * Only do so if the `useUserColorAsChatBackgroundColor` setting is enabled.
   * @param {HTMLElement} html The rendered chat message element.
   * @param {object} _messageData Unused message context, kept for signature compatibility.
   * @param {string} authorColor The CSS color of the message author.
   * @returns {void}
   */
  static setChatMessageBackground(html, _messageData, authorColor) {
    const useUserBackgroundColor = ChatPortrait.settings.useUserColorAsChatBackgroundColor;
    if (useUserBackgroundColor) {
      //html.setAttribute('style','background-color:' + authorColor + ';background-blend-mode:screen;');
      // The parchment texture is what turns the author color into its lighter version, and a
      // relative URL in an inline style is resolved against the document URL, so it loses the
      // route prefix of the server and the image is not found (issue #54).
      html.style.background = `url(${foundry.utils.getRoute("ui/parchment.jpg")}) repeat`;
      html.style.backgroundColor = authorColor;
      //
      html.style.backgroundBlendMode = "screen";
    }
  }
  /**
   * Set the border color of the entire message to be the color for the author.
   * Only do so if
   *  - chatBorderColor setting is true AND
   *  - someone further up the chain hasn't already changed the color
   * @param {HTMLElement} html The rendered chat message element.
   * @param {object} messageData Message context, updated with the applied border color.
   * @param {string} authorColor The CSS color of the message author.
   * @returns {void}
   */
  static setChatMessageBorder(html, messageData, authorColor) {
    const useUserBorderColor = ChatPortrait.settings.useUserColorAsChatBorderColor;
    // only override the border color if someone further up the chain hasn't already done so.
    if (useUserBorderColor && !messageData.borderColor) {
      html.style.borderColor = authorColor;
      messageData.borderColor = authorColor;
    }
  }
  /**
   * The current module settings snapshot used by the portrait rendering code.
   * @returns {object} The settings values read from the settings store.
   */
  static get settings() {
    //return mergeObject(this.defaultSettings, <ChatPortraitSettings>game.settings.get(MODULE_ID, 'settings'));
    //return mergeObject(this.defaultSettings,{
    return {
      //borderShapeList: Settings.getBorderShapeList(),
      disableChatPortrait: SettingsForm.getDisableChatPortrait(),
      hideSystemPortrait: SettingsForm.getHideSystemPortrait(),
      useTokenImage: SettingsForm.getUseTokenImage(),
      doNotUseTokenImageWithSpecificType: SettingsForm.getDoNotUseTokenImageWithSpecificType(),
      useTokenName: SettingsForm.getUseTokenName(),
      portraitSize: SettingsForm.getPortraitSize(),
      portraitSizeItem: SettingsForm.getPortraitSizeItem(),
      borderShape: SettingsForm.getBorderShape(),
      useUserColorAsBorderColor: SettingsForm.getUseUserColorAsBorderColor(),
      borderColor: SettingsForm.getBorderColor(),
      borderWidth: SettingsForm.getBorderWidth(),
      useUserColorAsChatBackgroundColor: SettingsForm.getUseUserColorAsChatBackgroundColor(),
      useUserColorAsChatBorderColor: SettingsForm.getUseUserColorAsChatBorderColor(),
      // flavorNextToPortrait: SettingsForm.getFlavorNextToPortrait(),
      forceNameSearch: SettingsForm.getForceNameSearch(),
      // hoverTooltip: SettingsForm.getHoverTooltip(),
      textSizeName: SettingsForm.getTextSizeName(),
      displaySetting: SettingsForm.getDisplaySetting(),
      useAvatarImage: SettingsForm.getUseAvatarImage(),
      displayPlayerName: SettingsForm.getDisplayPlayerName(),
      // displayUnknown: SettingsForm.getDisplayUnknown(),
      // displayUnknownPlaceHolderActorName: SettingsForm.getDisplayUnknownPlaceHolderActorName(),
      // displayUnknownPlaceHolderItemName: SettingsForm.getDisplayUnknownPlaceHolderItemName(),
      // displayUnknownPlaceHolderItemIcon: SettingsForm.getDisplayUnknownPlaceHolderItemIcon(),
      displaySettingOTHER: SettingsForm.getDisplaySettingOTHER(),
      displaySettingOOC: SettingsForm.getDisplaySettingOOC(),
      displaySettingIC: SettingsForm.getDisplaySettingIC(),
      displaySettingEMOTE: SettingsForm.getDisplaySettingEMOTE(),
      displaySettingWHISPER: SettingsForm.getDisplaySettingWHISPER(),
      displaySettingROLL: SettingsForm.getDisplaySettingROLL(),
      displaySettingWhisperToOther: SettingsForm.getDisplaySettingWhisperToOther(),
      // customStylingMessageSystem: SettingsForm.getCustomStylingMessageSystem(),
      customStylingMessageText: SettingsForm.getCustomStylingMessageText(),
      customStylingMessageImage: SettingsForm.getCustomStylingMessageImage(),
      displayMessageTag: SettingsForm.getDisplayMessageTag(),
      // displayMessageTagNextToName: SettingsForm.getDisplayMessageTagNextToName(),
      useImageReplacer: SettingsForm.getUseImageReplacer(),
      useImageReplacerDamageType: SettingsForm.getUseImageReplacerDamageType(),
      applyOnCombatTracker: SettingsForm.getApplyOnCombatTracker(),
      // applyPreCreateChatMessagePatch: SettingsForm.getApplyPreCreateChatMessagePatch(),
      disablePortraitForAliasGmMessage: SettingsForm.getDisablePortraitForAliasGmMessage(),
      setUpPortraitForAliasGmMessage: SettingsForm.getSetUpPortraitForAliasGmMessage(),
    };
  }
  /**
   * Get default settings object.
   * @returns {Record<string, unknown>}
   */
  static get defaultSettings() {
    return {
      useTokenImage: false,
      doNotUseTokenImageWithSpecificType: "",
      useTokenName: false,
      hideSystemPortrait: true,
      portraitSize: 36,
      portraitSizeItem: 36,
      borderShape: "square",
      useUserColorAsBorderColor: true,
      borderColor: "#000000",
      borderWidth: 2,
      useUserColorAsChatBackgroundColor: false,
      useUserColorAsChatBorderColor: false,
      // flavorNextToPortrait: false,
      forceNameSearch: false,
      // hoverTooltip: false,
      textSizeName: 0,
      displaySetting: "allCards",
      useAvatarImage: false,
      displayPlayerName: false,
      //   displayUnknown: "none",
      //   displayUnknownPlaceHolderActorName: "Unknown Actor",
      //   displayUnknownPlaceHolderItemName: "Unknown Item",
      //   displayUnknownPlaceHolderItemIcon: `modules/${CONSTANTS.MODULE_ID}/assets/inv-unidentified.png`,
      displaySettingOTHER: true,
      displaySettingOOC: true,
      displaySettingIC: true,
      displaySettingEMOTE: true,
      displaySettingWHISPER: true,
      displaySettingROLL: true,
      displaySettingWhisperToOther: false,
      // customStylingMessageSystem: false,
      customStylingMessageText: "",
      customStylingMessageImage: "",
      displayMessageTag: false,
      // displayMessageTagNextToName: false,
      useImageReplacer: true,
      useImageReplacerDamageType: true,
      applyOnCombatTracker: false,
      // applyPreCreateChatMessagePatch: false,
      disablePortraitForAliasGmMessage: false,
      setUpPortraitForAliasGmMessage: "",
    };
  }
  // static getSpeakerImage = function (message, useTokenImage):string {
  //   const speaker = message.speaker;
  //   if (speaker) {
  //       if (speaker.token && useTokenImage) {
  //           const token = canvas?.tokens?.getDocuments().get(speaker.token);
  //           if (token) {
  //               return token.texture.src;
  //           }
  //       }
  //       if (speaker.actor && !useTokenImage) {
  //           const actor = Actors.instance.get(speaker.actor);
  //           if (actor) {
  //             return actor.img;
  //           }
  //       }
  //   }
  //   return "icons/svg/mystery-man.svg";
  // }
  // static showSpeakerImage = function (message, useTokenImage):boolean {
  //   const speaker = message.speaker;
  //   if (!speaker) {
  //       return false;
  //   } else {
  //     let bHasImage = false;
  //     if (speaker.token && useTokenImage) {
  //         const token = canvas?.tokens?.getDocuments().get(speaker.token);
  //         if (token) {
  //             bHasImage = bHasImage || token.texture.src != null;
  //         }
  //     }
  //     if (speaker.actor) {
  //         const actor = Actors.instance.get(speaker.actor);
  //         if (actor) {
  //             bHasImage = bHasImage || actor.img != null;
  //         }
  //     }
  //     if (!bHasImage) {
  //         return false;
  //     }else{
  //       return true;
  //     }
  //   }
  // }
  /**
   * Resolve the Actor referenced by a chat message speaker.
   * @param {object} speaker The speaker data of the message.
   * @returns {object|undefined} The matching Actor, when available.
   */
  static getActorFromSpeaker(speaker) {
    let actor = game.actors?.get(speaker.actor);
    if (!actor) {
      actor =
        game.scenes?.get(speaker.scene)?.tokens?.get(speaker.token)?.actor ?? canvas.tokens?.get(speaker.token)?.actor;
    }

    const forceNameSearch = ChatPortrait.settings.forceNameSearch;
    if (!actor && forceNameSearch) {
      actor = game.actors?.find((a) => a.token?.name === speaker.alias);
    }
    return actor;
  }
  /**
   * Resolve an Actor from its identifier, falling back to the token on the canvas.
   * @param {string} actorID The Actor identifier.
   * @param {string} [tokenID] The Token identifier used as fallback.
   * @returns {object|undefined} The matching Actor, when available.
   */
  static getActorFromActorID(actorID, tokenID) {
    let actor = game.actors?.get(actorID);
    if (!actor) {
      actor = canvas.tokens?.get(tokenID)?.actor;
    }

    // const forceNameSearch = ChatPortrait.settings.forceNameSearch;
    // if (!actor && forceNameSearch) {
    //     actor = game.actors?.find((a: Actor) => a.token.name === speaker.alias);
    // }
    return actor;
  }
  /**
   * Resolve the image replacer assets (main icon and damage type icons) matching a message content.
   * @param {object[]} imageReplacer The configured image replacer entries.
   * @param {string} innerText The text of the item name element.
   * @param {HTMLElement} elementItemContent The message content element used for text matching.
   * @returns {ImageReplacerData} The resolved icons.
   */
  static getImagesReplacerAsset(imageReplacer, innerText, elementItemContent) {
    //let value:string[] = new Array();
    const value = new ImageReplacerData();
    let innerTextTmp = innerText;
    //let betterRollLabelAttack = ($(elementItemContent).find(".br5e-roll-label")[0])?.innerText;
    //let betterRollLabelDamage = ($(elementItemContent).find(".br5e-roll-label")[1])?.innerText;
    // const fullTextContent = $(elementItemContent)[0]?.innerText;
    const textToCheck = elementItemContent?.innerText || "";
    const fullTextContent = textToCheck.toLowerCase().trim();
    // TODO special word for integration multisystem and help to identify the chat text
    const check = i18n(`${CONSTANTS.MODULE_ID}.labels.check`);
    const ability = i18n(`${CONSTANTS.MODULE_ID}.labels.ability`);
    const skill = i18n(`${CONSTANTS.MODULE_ID}.labels.skill`);
    const checkEN = i18n(`${CONSTANTS.MODULE_ID}.labels.checkEN`);
    const abilityEN = i18n(`${CONSTANTS.MODULE_ID}.labels.abilityEN`);
    const skillEN = i18n(`${CONSTANTS.MODULE_ID}.labels.skillEN`);
    const innerTextDamageTmp = fullTextContent; //Damage -Slashing
    if (innerTextTmp) {
      // Clean up the string for multisystem (D&D5, PF2, ecc.)
      //let text:string = "";
      innerTextTmp = innerTextTmp.toLowerCase().trim();
      const arr1 = innerTextTmp.split(/\r?\n/);
      for (let i = 0; i < arr1.length; i++) {
        let text = arr1[i];
        if (text) {
          // Keywords to avoid for all the system ?
          if (
            text.indexOf(check) !== -1 ||
            text.indexOf(ability) !== -1 ||
            text.indexOf(skill) !== -1 ||
            text.indexOf(checkEN) !== -1 ||
            text.indexOf(abilityEN) !== -1 ||
            text.indexOf(skillEN) !== -1
          ) {
            // is ok ??
          } else {
            continue;
          }
          text = text.replace(/\W/g, " ");
          text = text.replace(skill, "");
          text = text.replace(check, "");
          text = text.replace(ability, "");
          text = text.replace(skillEN, "");
          text = text.replace(checkEN, "");
          text = text.replace(abilityEN, "");
          text = text.replace(/[0-9]/g, "");
          text = text.toLowerCase().trim();
          for (const objKey in imageReplacer) {
            const obj = imageReplacer[objKey];
            if (obj) {
              const key = obj.name;
              const mykeyvalue = i18n(key);
              if (mykeyvalue) {
                //mykeyvalue = mykeyvalue.toLowerCase().trim();
                //let arr2 = mykeyvalue.split(/\r?\n/);
                //for (let j = 0; j < arr2.length; j++) {
                let keyValue = mykeyvalue; //arr2[j];
                if (keyValue) {
                  keyValue = keyValue.replace(/\W/g, " ");
                  keyValue = keyValue.replace(skill, "");
                  keyValue = keyValue.replace(check, "");
                  keyValue = keyValue.replace(ability, "");
                  keyValue = keyValue.replace(skillEN, "");
                  keyValue = keyValue.replace(checkEN, "");
                  keyValue = keyValue.replace(abilityEN, "");
                  keyValue = keyValue.replace(/[0-9]/g, "");
                  keyValue = keyValue.toLowerCase().trim();
                  if (text.trim().indexOf(i18n(keyValue).toLowerCase()) !== -1) {
                    // if (text.trim().indexOf(keyValue) !== -1) {
                    //value.push(imageReplacer[key]);
                    value.iconMainReplacer = obj.icon; //imageReplacer[key];
                    break;
                  }
                }
                //}
              }
            }
          }
        }
      }
    } // InnerTexTmp
    if (ChatPortrait.settings.useImageReplacerDamageType && innerTextDamageTmp) {
      const damageTypes = [];
      const arr4 = innerTextDamageTmp.split(/\r?\n/);
      for (let i = 0; i < arr4.length; i++) {
        let textDamage = arr4[i];
        if (textDamage) {
          textDamage = textDamage.replace(/\W/g, " ");
          textDamage = textDamage.replace(skill, "");
          textDamage = textDamage.replace(check, "");
          textDamage = textDamage.replace(ability, "");
          textDamage = textDamage.replace(skillEN, "");
          textDamage = textDamage.replace(checkEN, "");
          textDamage = textDamage.replace(abilityEN, "");
          textDamage = textDamage.replace(/[0-9]/g, "");
          textDamage = textDamage.toLowerCase().trim();
          for (const keydamageObjeKey in API.imageReplacerDamageType) {
            const keydamageObj = API.imageReplacerDamageType[keydamageObjeKey];
            const keydamage = keydamageObj.name;
            const mykeydamagevalue = i18n(keydamage);
            if (mykeydamagevalue) {
              //mykeydamagevalue = mykeydamagevalue.toLowerCase().trim();
              //let arr3 = mykeydamagevalue.split(/\r?\n/);
              //for (let x = 0; x < arr3.length; x++) {
              let damageValue = mykeydamagevalue; //arr3[x];
              if (damageValue) {
                damageValue = damageValue.replace(/\W/g, " ");
                damageValue = damageValue.replace(skill, "");
                damageValue = damageValue.replace(check, "");
                damageValue = damageValue.replace(ability, "");
                damageValue = damageValue.replace(skillEN, "");
                damageValue = damageValue.replace(checkEN, "");
                damageValue = damageValue.replace(abilityEN, "");
                damageValue = damageValue.replace(/[0-9]/g, "");
                damageValue = damageValue.toLowerCase().trim();
                damageValue = " " + damageValue;
                if (textDamage.trim().indexOf(i18n(damageValue).toLowerCase()) !== -1) {
                  // if (textDamage.toLowerCase().trim().indexOf(damageValue) !== -1) {
                  const srcdamageType = keydamageObj.icon; //imageReplacerDamageType[keydamage];
                  damageTypes.push(srcdamageType);
                  // Add all damage types
                }
              }
              //}
            }
          }
        }
        value.iconsDamageType = damageTypes;
      }
    }
    return value;
  }
  /**
   * Whether the image replacer feature is enabled for the current message.
   * @param {HTMLElement} _html The rendered chat message element, currently unused.
   * @returns {boolean} True when the image replacer must be applied.
   */
  static useImageReplacer(_html) {
    if (ChatPortrait.settings.useImageReplacer) {
      // if (isMonkTokenBarXP(html)) {
      //   return false;
      // }
      return true;
    }
    return false;
  }
  /**
   * Inject the blind/self/private/whisper indicator tag into the message header.
   * @param {HTMLElement} _html The rendered chat message element, currently unused.
   * @param {object} messageData Message context providing whisper, blind and roll flags.
   * @param {HTMLElement} messageElement The element receiving the indicator.
   * @param {string} gameSystemId The active game system identifier.
   * @returns {void}
   */
  static injectMessageTag(_html, messageData, messageElement, gameSystemId) {
    /*
    let timestampTag = html.find(".message-timestamp");
    if (ChatPortrait.settings.displayMessageTagNextToName) {
      // timestampTag = html.find(`h4.chat-portrait-text-size-name-${gameSystemId}`);
      timestampTag = html.find(`h4.chat-portrait-text-content-name-${gameSystemId}`);
    }
    */
    //const timestampTag = html.find(`h4.chat-portrait-text-content-name-${gameSystemId}`);
    // const timestampTag = $(messageElement);
    // const indicatorElement = $("<span>");
    // indicatorElement.addClass(`chat-portrait-indicator-${gameSystemId}`);
    const indicatorElement = document.createElement("span");
    if (!indicatorElement.classList.contains(`chat-portrait-indicator-${gameSystemId}`)) {
      indicatorElement.classList.add(`chat-portrait-indicator-${gameSystemId}`);
    }
    const whisperTargets = messageData.whisper;
    const isBlind = messageData.blind || false;
    const isWhisper = whisperTargets?.length > 0 || false;
    const isSelf = isWhisper && whisperTargets.length === 1 && whisperTargets[0] === messageData.user;
    //
    const isRoll = messageData.rolls !== undefined;
    // Inject tag to the left of the timestamp
    if (isBlind) {
      // indicatorElement.text(i18n("CHAT.RollBlind"));
      // timestampTag.before(indicatorElement);
      indicatorElement.innerText = i18n("CHAT.RollBlind");
      messageElement.appendChild(indicatorElement);
    } else if (isSelf && whisperTargets[0]) {
      // indicatorElement.text(i18n("CHAT.RollSelf"));
      // timestampTag.before(indicatorElement);
      indicatorElement.innerText = i18n("CHAT.RollSelf");
      messageElement.appendChild(indicatorElement);
    } else if (isRoll && isWhisper) {
      // indicatorElement.text(i18n("CHAT.RollPrivate"));
      // timestampTag.before(indicatorElement);
      indicatorElement.innerText = i18n("CHAT.RollPrivate");
      messageElement.appendChild(indicatorElement);
    } else if (isWhisper) {
      // indicatorElement.text(i18n(`${CONSTANTS.MODULE_ID}.whisper`));
      // timestampTag.before(indicatorElement);
      indicatorElement.innerText = i18n(`${CONSTANTS.MODULE_ID}.whisper`);
      messageElement.appendChild(indicatorElement);
    }
  }
  /**
   * Append the whisper sender/recipients recap to the message card header.
   * @param {HTMLElement} html The rendered chat message element.
   * @param {object} messageData Message context providing alias, whisper targets and roll flag.
   * @param {string} gameSystemId The active game system identifier.
   * @returns {void}
   */
  static injectWhisperParticipants(html, messageData, gameSystemId) {
    const alias = messageData.alias;
    const whisperTargetString = messageData.whisperTo;
    const whisperTargetIds = messageData.whisper;
    const isWhisper = whisperTargetIds?.length > 0 || false;
    //
    const isRoll = messageData.rolls !== undefined;
    const authorId = messageData.user;
    const userId = game.user?.id;
    if (!isWhisper) return;
    if (userId !== authorId && !whisperTargetIds.includes(userId)) return;
    // remove the old whisper to content, if it exists
    html.querySelectorAll(`.chat-portrait-whisper-to-${gameSystemId}`).forEach((element) => element.remove());
    // if this is a roll
    if (isRoll) return;
    // add new content
    const messageHeader = html.querySelector(".card-header"); // message-header
    const whisperParticipants = document.createElement("span");
    whisperParticipants.classList.add(`chat-portrait-whisper-to-${gameSystemId}`);
    const whisperFrom = document.createElement("span");
    whisperFrom.textContent = `${i18n(`${CONSTANTS.MODULE_ID}.from`)}: ${alias}`;
    const whisperTo = document.createElement("span");
    whisperTo.textContent = `${i18n("CHAT.To")}: ${whisperTargetString}`;
    whisperParticipants.append(whisperFrom);
    whisperParticipants.append(whisperTo);
    messageHeader?.append(whisperParticipants);
  }
  /**
   * Whether an image path points to a wildcard token image.
   * @param {string} imgUrl The image path to inspect.
   * @returns {boolean} True when the file name is the wildcard placeholder.
   */
  static isWildcardImage(imgUrl) {
    try {
      const filename = imgUrl.split("/").pop();
      const baseFileName = filename.substr(0, filename.lastIndexOf("."));
      return baseFileName === "*";
    } catch {
      //TODO must check other systems
      return false;
    }
  }
  /**
   * Whether an image path points to a video asset.
   * @param {string} imgSrc The asset path to inspect.
   * @returns {boolean} True when the asset is a webm video.
   */
  static isVideo(imgSrc) {
    const re = /(?:\.([^.]+))?$/;
    const ext = re.exec(imgSrc)?.[1];
    return ext === "webm";
  }
  /**
   * Create the video element used as portrait for a video asset.
   * @param {string} videoSrc The video asset path.
   * @returns {HTMLVideoElement} The configured video element.
   */
  static createVideoElement(videoSrc) {
    const video = document.createElement("video");
    video.src = videoSrc;
    video.autoplay = false;
    video.controls = false;
    video.muted = true;
    return video;
  }
  /**
   * Resolve the portrait image path used by the combat tracker entry of a combatant.
   * @param {string} tokenID The Token identifier.
   * @param {string} actorID The Actor identifier.
   * @param {string} userID The User identifier owning the token, when relevant.
   * @param {string} sceneID The Scene identifier of the combatant.
   * @param {boolean} isOwnedFromPLayer Whether the token is owned by a player.
   * @returns {string|undefined} The resolved image path.
   */
  static loadImagePathForCombatTracker(tokenID, actorID, userID, sceneID, isOwnedFromPLayer) {
    const imgFinal = CONSTANTS.DEF_TOKEN_IMG_PATH;
    //
    // CASE 1
    if ((!tokenID && !actorID) || ChatPortrait.settings.useAvatarImage) {
      if (userID && ChatPortrait.settings.useAvatarImage && !ChatPortrait.isGMFromUserID(userID)) {
        const imgAvatar = ChatPortrait.getUserAvatarImageFromUserID(userID);
        if (imgAvatar && !imgAvatar.includes(CONSTANTS.DEF_TOKEN_IMG_NAME)) {
          return imgAvatar;
        } else {
          logger.warn(
            "No specific avatar player image found it for player '" + ChatPortrait.getUserNameFromUserID(userID) + "'",
          );
          return imgAvatar ? imgAvatar : imgFinal;
        }
      } else if (!tokenID && !actorID) {
        if (userID && ChatPortrait.settings.useAvatarImage) {
          const imgAvatar = ChatPortrait.getUserAvatarImageFromUserID(userID);
          if (imgAvatar && !imgAvatar.includes(CONSTANTS.DEF_TOKEN_IMG_NAME)) {
            return imgAvatar;
          } else {
            // This is just a partial solution....
            // const currentToken:Token = ChatPortrait.getFirstPlayerToken();
            // if(currentToken){
            //   speaker.token = currentToken;
            //   return currentToken.texture.src;
            // }else{
            //logger.warn("No specific avatar player image found it for player '"+ChatPortrait.getUserName(message)+"'");
            //return imgAvatar ? imgAvatar : imgFinal;
            // }
          }
        } else {
          //logger.warn("No message user is found");
          return imgFinal;
        }
      }
    }
    // It's a chat message associated with an actor
    let useTokenImage = ChatPortrait.settings.useTokenImage;
    const actor = ChatPortrait.getActorFromActorID(actorID, tokenID);
    const doNotUseTokenImageWithSpecificType = ChatPortrait.settings.doNotUseTokenImageWithSpecificType
      ? String(ChatPortrait.settings.doNotUseTokenImageWithSpecificType).split(",")
      : [];
    if (doNotUseTokenImageWithSpecificType.length > 0 && doNotUseTokenImageWithSpecificType.includes(actor?.type)) {
      useTokenImage = false;
    }
    // Make sense only for player and for non GM
    if (actor?.type === "character" && ChatPortrait.settings.useAvatarImage && !ChatPortrait.isGMFromUserID(userID)) {
      const imgAvatar = ChatPortrait.getUserAvatarImageFromUserID(userID);
      if (imgAvatar && !imgAvatar.includes(CONSTANTS.DEF_TOKEN_IMG_NAME)) {
        return imgAvatar;
      } else {
        //logger.warn("No specific avatar player image found it for player '"+ChatPortrait.getUserName(message)+"'");
      }
    }
    let tokenDocument;
    //
    let tokenDocumentData;
    if (tokenID) {
      tokenDocument = ChatPortrait.getTokenFromIds(sceneID, tokenID, actorID);
      // THIS PIECE OF CODE IS PROBABLY NOT NECESSARY ANYMORE ??
      if (!tokenDocument) {
        try {
          tokenDocument = canvas?.tokens?.getDocuments().find((token) => token.id === tokenID);
          //token = canvas?.tokens?.getDocuments().find(speaker.token);
        } catch {
          // Do nothing
        }
        if (!tokenDocument) {
          tokenDocumentData = game.scenes?.get(sceneID)?.tokens?.find((t) => t.id === tokenID); // Deprecated on 0.8.6
        } else {
          tokenDocumentData = tokenDocument;
        }
      } else {
        tokenDocumentData = tokenDocument;
      }
      let imgToken = "";
      if (tokenDocumentData) {
        if (useTokenImage) {
          if (tokenDocumentData?.img) {
            imgToken = tokenDocumentData.img;
          }
          if ((!imgToken || ChatPortrait.isWildcardImage(imgToken)) && tokenDocumentData?.img) {
            imgToken = tokenDocumentData?.img;
          }
        } else {
          if (tokenDocumentData?.delta?.img) {
            imgToken = tokenDocumentData.delta.img;
          }
          if ((!imgToken || ChatPortrait.isWildcardImage(imgToken)) && tokenDocumentData?.delta?.img) {
            imgToken = tokenDocumentData.delta.img;
          }
        }
        // if((!imgToken || ChatPortrait.isWildcardImage(imgToken)) || imgToken.includes(CONSTANTS.DEF_TOKEN_IMG_NAME)){
        //return useTokenImage ? <string>actor?.token.texture.src  : <string>actor?.token.texture.src ; // actor?.img; // Deprecated on 0.8.6
        //return useTokenImage ? actor?.token.texture.src : actor.img; // actor?.img; // Deprecated on 0.8.6
        //}
        if (imgToken && !ChatPortrait.isWildcardImage(imgToken) && !imgToken.includes(CONSTANTS.DEF_TOKEN_IMG_NAME)) {
          return imgToken;
        }
      }
    }
    // MOD COMBAT TRACKER NEED TOKEN RETRIEVE ANYWAY IF TOKEN IS NOT OWNED
    let imgToken = "";
    if (!useTokenImage && !isOwnedFromPLayer) {
      if (tokenDocumentData?.img) {
        imgToken = tokenDocumentData.img;
      }
      if ((!imgToken || ChatPortrait.isWildcardImage(imgToken)) && tokenDocumentData?.texture.src) {
        imgToken = tokenDocumentData?.texture.src;
      }
      if (imgToken && !ChatPortrait.isWildcardImage(imgToken) && !imgToken.includes(CONSTANTS.DEF_TOKEN_IMG_NAME)) {
        return imgToken;
      }
    }
    // END MOD COMBAT TRACKER IF TOKEN IS NOT OWNED
    let imgActor = "";
    if (actor) {
      if ((!imgActor || imgActor.includes(CONSTANTS.DEF_TOKEN_IMG_NAME)) && useTokenImage) {
        // Foundry 14 removed the deprecated actor.token accessor: the prototype token carries the art.
        imgActor = actor?.prototypeToken?.texture?.src;
        if (imgActor && ChatPortrait.isWildcardImage(imgActor)) {
          imgActor = "";
        }
      }
      if ((!imgActor || imgActor.includes(CONSTANTS.DEF_TOKEN_IMG_NAME)) && useTokenImage) {
        //
        imgActor = actor?.prototypeToken?.texture?.src;
        if (imgActor && ChatPortrait.isWildcardImage(imgActor)) {
          imgActor = "";
        }
      }
      if (!imgActor || imgActor.includes(CONSTANTS.DEF_TOKEN_IMG_NAME)) {
        imgActor = actor?.img;
      }
      if (imgActor && !imgActor.includes(CONSTANTS.DEF_TOKEN_IMG_NAME)) {
        return imgActor;
      }
    }
    const imgAvatar = ChatPortrait.getUserAvatarImageFromUserID(userID);
    // if (isMonkTokenBarXP(html)) {
    //   return imgAvatar;
    // }else {
    if (imgAvatar && !imgAvatar.includes(CONSTANTS.DEF_TOKEN_IMG_NAME)) {
      return imgAvatar;
    } else {
      //logger.warn("No specific avatar player image found it for player '"+ChatPortrait.getUserName(message)+"'");
      return imgAvatar ? imgAvatar : CONSTANTS.INV_UNIDENTIFIED_BOOK;
    }
    // }
    //return  useTokenImage ? <string>actor?.token.texture.src : <string>actor?.img;
    //return useTokenImage ? actor?.token.texture.src : actor.img;
  }
}
/**
 * Read the Actor name referenced by a speaker.
 * @param {object} speaker The speaker data of the message.
 * @returns {string} The Actor name, or an empty string.
 */
ChatPortrait.getActorNameFromSpeaker = function (speaker) {
  const actor = ChatPortrait.getActorFromSpeaker(speaker); //game.actors.get(speaker.actor);
  if (actor) {
    return actor.name;
  }
  return speaker.alias;
};
/**
 * Read the prototype token name of the Actor referenced by a speaker.
 * @param {object} speaker The speaker data of the message.
 * @returns {string} The prototype token name, or an empty string.
 */
ChatPortrait.getPrototypeTokenNameFromSpeaker = function (speaker) {
  const actor = ChatPortrait.getActorFromSpeaker(speaker); //game.actors.get(speaker.actor);
  if (actor) {
    //
    if (actor?.prototypeToken) {
      //
      return actor?.prototypeToken.name;
    } else if (actor.token) {
      return actor.token.name;
    }
  }
  return speaker.alias;
};
/**
 * Read the token name referenced by a speaker.
 * @param {object} speaker The speaker data of the message.
 * @returns {string} The token name, or an empty string.
 */
ChatPortrait.getTokenNameFromSpeaker = function (speaker) {
  // TODO token before actor ?
  if (speaker.token) {
    const token = ChatPortrait.getTokenFromSpeaker(speaker);
    if (token) {
      return token.name;
    }
  }
  if (speaker.actor) {
    const actor = game.actors?.get(speaker.actor);
    if (actor) {
      // if(game.modules.get('anonymous')?.active && actor) {
      //     return game.modules.get('anonymous').api.getName(actor);
      // }
      //
      if (actor?.prototypeToken) {
        //
        return actor?.prototypeToken.name;
      } else if (actor.token) {
        return actor.token.name;
      }
      if (actor.hasPlayerOwner) {
        return actor.name;
      }
    }
  }
  if (game.user?.isGM) {
    return speaker.alias;
  }
  // return ChatPortrait.settings.displayUnknownPlaceHolderActorName; //'???';
  return "";
};
/**
 * Resolve the Token document referenced by a speaker.
 * @param {object} speaker The speaker data of the message.
 * @returns {object|null} The matching Token document, or null.
 */
ChatPortrait.getTokenFromSpeaker = function (speaker) {
  let token = null;
  if (speaker.token) {
    const sceneSpeaker = speaker.scene ? speaker.scene : game.scenes?.current?.id;
    const scene = game.scenes?.get(sceneSpeaker);
    const tokenSpeaker = scene?.tokens.get(speaker.token);
    token = ChatPortrait._getTokenFromScene(scene?.id, tokenSpeaker?.id);
    if (!token) {
      token = ChatPortrait._getTokenFromId(tokenSpeaker?.id);
    }
    if (!token && speaker.actor) {
      token = ChatPortrait._getTokenFromActor(speaker.actor);
    }
  }
  if (!token) {
    const actor = game.actors?.get(speaker.actor);
    if (actor) {
      //
      if (actor?.prototypeToken) {
        //
        token = actor?.prototypeToken;
      } else if (actor.token) {
        token = actor.token;
      }
    }
  }
  return !token ? null : token;
};
/**
 * Resolve a Token document from scene, token or actor identifiers.
 * @param {string} sceneID The Scene identifier.
 * @param {string} tokenID The Token identifier.
 * @param {string} actorID The Actor identifier used as last fallback.
 * @returns {object|null} The matching Token document, or null.
 */
ChatPortrait.getTokenFromIds = function (sceneID, tokenID, actorID) {
  let tokenDocument = ChatPortrait._getTokenFromScene(sceneID, tokenID);
  if (!tokenDocument) {
    tokenDocument = ChatPortrait._getTokenFromId(tokenID);
  }
  if (!tokenDocument && actorID) {
    tokenDocument = ChatPortrait._getTokenFromActor(actorID);
  }
  return tokenDocument;
};
/**
 * Resolve the first Token document of the viewed scene belonging to an Actor.
 * @param {string} actorID The Actor identifier.
 * @returns {object|null} The matching Token document, or null.
 */
ChatPortrait._getTokenFromActor = function (actorID) {
  let token = null;
  const scene = game.scenes?.get(game.user?.viewedScene);
  if (scene) {
    const thisSceneToken = scene.tokens.find((tokenTmp) => {
      return tokenTmp.actor && tokenTmp.actor.id === actorID;
    });
    if (thisSceneToken) {
      token = ChatPortrait._getTokenFromId(thisSceneToken.id);
    }
  }
  return token;
};
/**
 * Resolve a Token document from the canvas by its identifier.
 * @param {string} tokenId The Token identifier.
 * @returns {object|null} The matching Token document, or null.
 */
ChatPortrait._getTokenFromId = function (tokenId) {
  try {
    return canvas.tokens?.get(tokenId)?.document;
  } catch {
    return null;
  }
};
/**
 * Resolve a Token document by scanning the given Scene, or every Scene as fallback.
 * @param {string} sceneID The Scene identifier.
 * @param {string} tokenID The Token identifier.
 * @returns {object|null} The matching Token document, or null.
 */
ChatPortrait._getTokenFromScene = function (sceneID, tokenID) {
  const specifiedScene = game.scenes?.get(sceneID);
  if (specifiedScene) {
    //return ChatPortrait.getTokenForScene(specifiedScene, tokenID);
    if (!specifiedScene) {
      return null;
    }
    const tokenDoc = specifiedScene.tokens.find((tokenTmp) => {
      return tokenTmp.id === tokenID;
    });
    return tokenDoc;
  }
  let foundToken = null;
  game.scenes?.find((sceneTmp) => {
    //foundToken = ChatPortrait.getTokenForScene(scene, tokenID);
    if (!sceneTmp) {
      foundToken = null;
    }
    foundToken = sceneTmp.tokens.find((token) => {
      return token.id === tokenID;
    });
    return !!foundToken;
  });
  return foundToken;
};
// static getTokenForScene = function(scene, tokenID) {
//   if (!scene) {
//     return null;
//   }
//   return scene.tokens.find((token) => {
//     return token.id === tokenID;
//   });
// }
/**
 * Returns a list of selected (or owned, if no token is selected)
 * note: ex getSelectedOrOwnedToken
 */
ChatPortrait.getFirstSelectedToken = function () {
  try {
    canvas;
  } catch {
    // Canvas not ready
    return null;
  }
  // Get controlled token
  let token = null;
  const controlled = canvas.tokens?.controlled;
  // Do nothing if multiple tokens are selected
  if (controlled.length && controlled.length > 1) {
    token = controlled[0];
  }
  // If exactly one token is selected, take that
  return token;
};
/**
 * Returns a list of selected (or owned, if no token is selected)
 * note: ex getSelectedOrOwnedToken
 */
ChatPortrait.getFirstPlayerToken = function () {
  try {
    canvas;
  } catch {
    // Canvas not ready
    return null;
  }
  // Get controlled token
  let token = ChatPortrait.getFirstSelectedToken();
  if (!token) {
    //if(!controlled.length || controlled.length == 0 ){
    // If no token is selected use the token of the users character
    //
    token = canvas.tokens.placeables.find((token) => token.id === game.user?.character.id);
    //}
    // If no token is selected use the first owned token of the users character you found and is not GM
    if (!token && !game.user?.isGM) {
      token = canvas.tokens?.ownedTokens[0];
    }
  }
  return token;
};
/**
 * Whether the author of a message is a GM.
 * @param {object} message The message context providing the author.
 * @returns {boolean} True when the author is a GM.
 */
ChatPortrait.isSpeakerGM = function (message) {
  if (message.author) {
    let user = game.users?.get(message.author);
    if (!user) {
      user = game.users?.get(message?.author?.id);
    }
    if (user) {
      return user.isGM;
    } else {
      return false;
    }
  }
  return false;
};
/**
 * Whether a User identifier belongs to a GM.
 * @param {string} userID The User identifier.
 * @returns {boolean} True when the User is a GM.
 */
ChatPortrait.isGMFromUserID = function (userID) {
  if (userID) {
    const user = game.users?.get(userID);
    if (user) {
      return user.isGM;
    } else {
      return false;
    }
  }
  return false;
};
// The anonymous module handles unidentified speakers.
/**
 * Whether unknown speakers must be replaced by the placeholder portrait.
 * @returns {boolean} Always false: unidentified speakers are handled elsewhere.
 */
ChatPortrait.shouldOverrideMessageUnknown = () => false;
/**
 * Whether the missing-author warning was already reported.
 * @type {boolean}
 */
ChatPortrait.warnedMissingAuthor = false;
/**
 * Whether the current User must see the portrait styling for a message.
 * @param {object} message The message context providing the author.
 * @returns {boolean} True when the display setting matches the message author.
 */
ChatPortrait.shouldOverrideMessageStyling = function (message) {
  const setting = game.settings.get(CONSTANTS.MODULE_ID, "displaySetting");
  if (setting !== "none") {
    //const user = game.users.get(message.author);
    let user = game.users?.get(message.author);
    if (!user) {
      user = game.users?.get(message.author?.id);
    }
    if (!user) {
      user = game.users?.get(message.document?.user?.id);
    }
    if (user) {
      const isSelf = user.id === game.user?.id;
      const isGM = user.isGM;
      if (
        setting === "allCards" ||
        (setting === "self" && isSelf) ||
        (setting === "selfAndGM" && (isSelf || isGM)) ||
        (setting === "gm" && isGM) ||
        (setting === "player" && !isGM)
      ) {
        return true;
      }
    } else if (!ChatPortrait.warnedMissingAuthor) {
      // A message whose author cannot be resolved must not raise a notification on every render.
      ChatPortrait.warnedMissingAuthor = true;
      logger.warn("Impossible to get the author of a chat message: the portrait styling is skipped for it.");
    }
  }
  return false;
};
/**
 * Read the color of the User who authored a message.
 * @param {object} message The message context providing the author.
 * @returns {string} The User color, or an empty string.
 */
ChatPortrait.getUserColor = function (message) {
  const author = message?.author;
  if (!author) {
    return "";
  }
  let user = game.users?.get(author);
  if (!user) {
    user = game.users?.get(author.id);
    if (user) {
      return user.color;
    }
  }
  return "";
};
/**
 * Read the avatar image of the User who authored a message.
 * @param {object} message The message context providing the author.
 * @returns {string} The avatar path, or the default token image.
 */
ChatPortrait.getUserAvatarImageFromChatMessage = function (message) {
  let userId = "";
  // TODO CHECK THESE FOR FVTT10
  if (message.document?.user?.id) {
    userId = message.document.user.id;
  }
  if (!userId && message.author?.id) {
    userId = message.author.id;
  }
  if (!userId && message.author) {
    userId = message.author;
  }
  if (userId) {
    const user = game.users?.get(userId);
    if (user) {
      if (user && user.avatar) {
        // image path
        return user.avatar;
      }
    }
  }
  return CONSTANTS.DEF_TOKEN_IMG_PATH;
};
/**
 * Read the avatar image of a User.
 * @param {string} userId The User identifier.
 * @returns {string} The avatar path, or the default token image.
 */
ChatPortrait.getUserAvatarImageFromUserID = function (userId) {
  const user = game.users?.get(userId);
  if (user) {
    if (user && user.avatar) {
      // image path
      return user.avatar;
    }
  }
  return CONSTANTS.DEF_TOKEN_IMG_PATH;
};
/**
 * Read the name of the User who authored a message.
 * @param {object} message The message context providing the author.
 * @returns {string} The User name, or an empty string.
 */
ChatPortrait.getUserNameFromChatMessage = function (message) {
  let user = game.users?.get(message.author);
  if (!user) {
    user = game.users?.get(message.author.id);
  }
  if (user) {
    if (user && user.avatar) {
      // image path
      return user.name;
    }
  }
  return "";
};
/**
 * Read the name of a User.
 * @param {string} userID The User identifier.
 * @returns {string} The User name, or an empty string.
 */
ChatPortrait.getUserNameFromUserID = function (userID) {
  const user = game.users?.get(userID);
  if (user) {
    if (user && user.avatar) {
      // image path
      return user.name;
    }
  }
  return "";
};
/**
 * Whether a message is whispered to Users other than the current one.
 * @param {object} speakerInfo The message context providing the whisper targets.
 * @returns {boolean} True when the message is whispered to other Users.
 */
ChatPortrait.isWhisperToOther = function (speakerInfo) {
  const whisper = speakerInfo?.message?.whisper;
  return whisper && whisper.length > 0 && whisper.indexOf(game.userId) === -1;
};
/**
 * Replace the sender text of a message with the token name of the speaker.
 * @param {HTMLElement} messageSenderElem The element holding the sender text.
 * @param {object} speakerInfo The message context providing the speaker.
 * @returns {void}
 */
ChatPortrait.replaceSenderWithTokenName = function (messageSenderElem, speakerInfo) {
  if (!messageSenderElem) {
    return;
  }
  const speaker = speakerInfo?.message?.speaker ?? speakerInfo?.speaker ?? speakerInfo;
  if (!speaker) {
    return;
  }
  const alias = (speaker.alias ?? "").trim();
  const actorName = (ChatPortrait.getActorNameFromSpeaker(speaker) || "").trim();
  const prototypeTokenName = (ChatPortrait.getPrototypeTokenNameFromSpeaker(speaker) || "").trim();
  const tokenName = (ChatPortrait.getTokenNameFromSpeaker(speaker) || "").trim();
  logger.debug(`replaceSenderWithTokenName | Alias '${alias}'`);
  logger.debug(`replaceSenderWithTokenName | Actor Name '${actorName}'`);
  logger.debug(`replaceSenderWithTokenName | Prototype Token Name '${prototypeTokenName}'`);
  logger.debug(`replaceSenderWithTokenName | Token Name '${tokenName}'`);
  if (!tokenName) {
    return;
  }
  // The sender shows the message alias, but some systems render the Actor name instead.
  const displayedNames = [...new Set([alias, actorName])].filter((name) => name && name !== tokenName);
  if (!displayedNames.length) {
    return;
  }
  /**
   * Replace every displayed name with the token name.
   * @param {HTMLElement} senderElement The element holding the sender text.
   * @returns {number} The number of replaced text nodes.
   */
  const applyTokenName = (senderElement) => {
    if (!senderElement) {
      return 0;
    }
    let replaced = 0;
    for (const displayedName of displayedNames) {
      replaced += ChatPortrait.replaceMatchingTextNodes(senderElement, displayedName, tokenName);
    }
    return replaced;
  };
  if (applyTokenName(messageSenderElem) > 0) {
    logger.debug(`replaceSenderWithTokenName | The sender now shows the token name '${tokenName}'`);
  }
  // Some systems draw or redraw the sender after this hook, so keep watching the message.
  const messageElement = messageSenderElem.closest?.(".message") ?? messageSenderElem;
  ChatPortrait.watchSenderRedraw(messageElement, messageSenderElem, applyTokenName);
};
/**
 * Keep the token name in the sender when the game system draws or redraws it after the render hook.
 * @param {HTMLElement} messageElement The message element, which survives a system redraw.
 * @param {HTMLElement} messageSenderElem The sender element decorated by this hook.
 * @param {function(HTMLElement): number} applyTokenName Replaces the displayed names and returns the count.
 * @returns {void}
 */
ChatPortrait.watchSenderRedraw = function (messageElement, messageSenderElem, applyTokenName) {
  if (typeof MutationObserver !== "function") {
    return;
  }
  // The chat log may detach the message while it redraws it, so only the timeout stops the watcher.
  const observer = new MutationObserver(() => {
    // The system may replace the sender element entirely, so resolve it again for every redraw.
    applyTokenName(messageElement.querySelector?.(".message-sender") ?? messageSenderElem);
  });
  observer.observe(messageElement, { childList: true, subtree: true, characterData: true });
  // Stop watching even when the system never redraws the sender.
  const timer = setTimeout(() => observer.disconnect(), 5000);
  // Do not keep a Node.js process alive when this timer is the last handle.
  timer?.unref?.();
};
/**
 * Replace every text node exactly matching a value, walking the subtree recursively.
 * @param {Node} parent The subtree root to inspect.
 * @param {string} match The text to replace.
 * @param {string} replacement The replacement text.
 * @returns {number} The number of replaced text nodes.
 */
ChatPortrait.replaceMatchingTextNodes = function (parent, match, replacement) {
  const expected = typeof match === "string" ? match.trim() : "";
  if (!parent || !parent.hasChildNodes() || !expected) {
    return 0;
  }
  let replaced = 0;
  // Snapshot the child list because replacing a node mutates the live NodeList.
  for (const node of [...parent.childNodes]) {
    if (node.nodeType === Node.TEXT_NODE) {
      if (node.wholeText.trim() === expected) {
        node.parentNode.replaceChild(document.createTextNode(replacement), node);
        replaced++;
      }
    } else {
      replaced += ChatPortrait.replaceMatchingTextNodes(node, expected, replacement);
    }
  }
  return replaced;
};
/**
 * Append the player name badge to the message header.
 * @param {HTMLElement} headerTextElement The header element receiving the badge.
 * @param {HTMLElement} _messageSenderElem The sender element, currently unused.
 * @param {object} author The User who authored the message.
 * @param {string} gameSystemId The active game system identifier.
 * @returns {void}
 */
ChatPortrait.appendPlayerName = function (headerTextElement, _messageSenderElem, author, gameSystemId) {
  const playerName = author.name;
  const playerNameElem = document.createElement("span");
  playerNameElem.appendChild(document.createTextNode(playerName));
  if (!playerNameElem.classList.contains(`chat-portrait-playerName-${gameSystemId}`)) {
    playerNameElem.classList.add(`chat-portrait-playerName-${gameSystemId}`);
  }
  // messageSenderElem.append(playerNameElem);
  headerTextElement.appendChild(playerNameElem);
};
/**
 * Read the chat message style used to decide whether the portrait is visible.
 * @param {object} speakerInfo The message context providing the message style.
 * @returns {number|undefined} The chat message style constant, or undefined when unknown.
 */
ChatPortrait.getMessageTypeVisible = function (speakerInfo) {
  let messageType = speakerInfo.message?.style;
  switch (messageType) {
    case CONST.CHAT_MESSAGE_STYLES.OTHER:
      return CONST.CHAT_MESSAGE_STYLES.OTHER;
    case CONST.CHAT_MESSAGE_STYLES.OOC:
      return CONST.CHAT_MESSAGE_STYLES.OOC;
    case CONST.CHAT_MESSAGE_STYLES.IC:
      return CONST.CHAT_MESSAGE_STYLES.IC;
    case CONST.CHAT_MESSAGE_STYLES.EMOTE:
      return CONST.CHAT_MESSAGE_STYLES.EMOTE;
    default:
      // "Unknown tab
      return;
  }
  //return; // if there is some future new message type, its probably better to default to be visible than to hide it.
};
/**
 * Read the chat log element from the chat log application.
 * @param {object} [chatLog] The chat log application instance; defaults to the sidebar chat.
 * @returns {HTMLElement|null} The chat log element, or null when unavailable.
 */
ChatPortrait.getLogElement = function (chatLog) {
  const el = chatLog?.element ?? globalThis.ui?.chat?.element;
  if (!el) {
    return null;
  }
  if (typeof el.matches === "function" && el.matches(".chat-log")) {
    return el;
  }
  return el.querySelector?.(".chat-log") ?? null;
};
/**
 * Scroll the chat log to the bottom when the reader is already near it.
 * @returns {void}
 */
ChatPortrait.scrollChatToBottom = function () {
  const log = ChatPortrait.getLogElement();
  if (!log || !ChatPortrait.shouldScrollToBottom(log)) {
    return;
  }
  log.scrollTo({ behavior: "smooth", top: log.scrollHeight });
};
/**
 * Whether the chat log is close enough to the bottom to be scrolled automatically.
 * @param {HTMLElement} log The chat log element.
 * @returns {boolean} True when the automatic scroll must be applied.
 */
ChatPortrait.shouldScrollToBottom = function (log) {
  // If more than half chat log height above the actual bottom, don't do the scroll.
  const propOfClientHeightScrolled = (log.scrollHeight - log.clientHeight - log.scrollTop) / log.clientHeight;
  return propOfClientHeightScrolled <= 0.5;
};
