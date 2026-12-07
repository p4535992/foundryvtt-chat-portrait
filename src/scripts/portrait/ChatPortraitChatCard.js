import { ChatPortrait } from "./ChatPortrait.js";
import { logger } from "../logger.js";
/**
 * Class that encapsulates a better rolls card at runtime.
 * When a chat message enters the chat it should be binded
 * with ChatPortraitChatCard.bind().
 */
export class ChatPortraitChatCard extends globalThis.foundry.documents.ChatMessage {
  // id: string;
  // roll:Roll;
  constructor(message, html, speakerInfo, imageReplacer) {
    super(message);
    this.updateBinding(message, html, speakerInfo, imageReplacer);
  }
  /**
   * The live ChatMessage document bound to this card instance.
   * @returns {object|undefined} The ChatMessage document from the game collection.
   */
  get message() {
    return game.messages?.get(this.id);
  }
  /**
   * Initializes data. Used in the constructor or by ChatPortraitChatCard.bind().
   * @param {object} message The ChatMessage document being rendered.
   * @param {HTMLElement} html The rendered chat message element.
   * @param {object} speakerInfo Speaker, author and message context.
   * @param {object} [imageReplacer] Optional image replacer configuration.
   * @returns {void}
   * @private
   */
  updateBinding(message, html, speakerInfo, imageReplacer) {
    this.speaker = game.actors?.get(message.speaker.actor);
    ChatPortrait.onRenderChatMessage(message, html, speakerInfo, imageReplacer);
  }
  /**
   * Inflates an existing chat message, adding runtime elements
   * and events to it. Does nothing if the message is not the correct type.
   * @param {object} message The ChatMessage document being rendered.
   * @param {HTMLElement} html The rendered chat message element.
   * @param {object} speakerInfo Speaker, author and message context.
   * @param {object} [imageReplacer] Optional image replacer configuration.
   * @returns {Promise<ChatPortraitChatCard|null>} The bound card, or null when the message is not a chat card.
   */
  static async bind(message, html, speakerInfo, imageReplacer) {
    const chatCard = html.querySelectorAll(".message-sender");
    if (chatCard.length === 0) {
      return null;
    }
    // Check if the card already exists
    const existing = message.ChatPortraitCardBinding;
    if (existing) {
      logger.info("Retrieved existing card");
      //existing.updateBinding(message, chatCard);
      existing.updateBinding(message, html, speakerInfo, imageReplacer);
      // Pulse the card to make it look more obvious
      // Wait for the event queue before doing so to allow CSS calculations to work,
      // otherwise the border color will be incorrectly transparent
      window.setTimeout(() => {
        //
        globalThis.gsap?.from(html, {
          "border-color": "red",
          "box-shadow": "0 0 6px inset #ff6400",
          duration: 2,
        });
      }, 0);
      // Scroll to bottom if the last card had updated
      const messagesSize = game.messages?.size || 0;
      const last = game.messages?.contents[messagesSize - 1];
      if (last?.id === existing.id) {
        //window.setTimeout(() => { ui.chat?.scrollBottom(); }, 0);
        window.setTimeout(function () {
          const log = document.querySelector("#chat-log");
          const shouldForceScroll = log ? ChatPortrait.shouldScrollToBottom(log) : false;
          if (log && shouldForceScroll) {
            log.scrollTo({ behavior: "smooth", top: log.scrollHeight });
          }
        }, 50);
      }
      return existing;
    } else {
      const newCard = new ChatPortraitChatCard(message, html, speakerInfo, imageReplacer);
      message.ChatPortraitCardBinding = newCard;
      return newCard;
    }
  }
}
