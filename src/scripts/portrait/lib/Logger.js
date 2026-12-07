import CONSTANTS from "../constants.js";

// ================================
// Logger utility
// ================================
/**
 * Module logger prefixing every message with the module identifier.
 */
export default class Logger {
  /**
   * Whether the debug logging is enabled by the module setting or by the dev mode module.
   * @returns {boolean} True when the debug messages must be printed.
   */
  static get DEBUG() {
    return (
      game.settings.get(CONSTANTS.MODULE_ID, "debug") ||
      game.modules.get("_dev-mode")?.api?.getPackageDebugValue(CONSTANTS.MODULE_ID, "boolean")
    );
  }
  // export let debugEnabled = 0;
  // 0 = none, warnings = 1, debug = 2, all = 3

  /**
   * Print a debug message when the debug logging is enabled.
   * @param {string} msg The message to print.
   * @param {...*} args Additional values forwarded to the console.
   * @returns {string} The original message.
   */
  static debug(msg, ...args) {
    try {
      if (
        game.settings.get(CONSTANTS.MODULE_ID, "debug") ||
        game.modules.get("_dev-mode")?.api?.getPackageDebugValue(CONSTANTS.MODULE_ID, "boolean")
      ) {
        console.log(`DEBUG | ${CONSTANTS.MODULE_ID} | ${msg}`, ...args);
      }
    } catch (e) {
      console.error(e.message);
    }
    return msg;
  }

  /**
   * Print an object on the console with the module prefix.
   * @param {...*} args The values to print.
   * @returns {string} The printed message.
   */
  static logObject(...args) {
    return this.log("", args);
  }

  /**
   * Print an informational message on the console.
   * @param {string} message The message to print.
   * @param {...*} args Additional values forwarded to the console.
   * @returns {string} The prefixed message.
   */
  static log(message, ...args) {
    try {
      message = `${CONSTANTS.MODULE_ID} | ${message}`;
      console.log(message.replace("<br>", "\n"), ...args);
    } catch (e) {
      console.error(e.message);
    }
    return message;
  }

  /**
   * Show a notification and print the same message on the console.
   * @param {string} message The message to show.
   * @param {...*} args Additional values forwarded to the console.
   * @returns {string} The prefixed message.
   */
  static notify(message, ...args) {
    try {
      message = `${CONSTANTS.MODULE_ID} | ${message}`;
      ui.notifications?.notify(message);
      console.log(message.replace("<br>", "\n"), ...args);
    } catch (e) {
      console.error(e.message);
    }
    return message;
  }

  /**
   * Print an informational message, optionally showing it as a notification.
   * @param {string} info The message to print.
   * @param {boolean} [notify] Whether the message must be shown as a notification.
   * @param {...*} args Additional values forwarded to the console.
   * @returns {string} The prefixed message.
   */
  static info(info, notify = false, ...args) {
    try {
      info = `${CONSTANTS.MODULE_ID} | ${info}`;
      if (notify) {
        ui.notifications?.info(info);
      }
      console.log(info.replace("<br>", "\n"), ...args);
    } catch (e) {
      console.error(e.message);
    }
    return info;
  }

  /**
   * Print a warning, optionally showing it as a notification.
   * @param {string} warning The warning message.
   * @param {boolean} [notify] Whether the warning must be shown as a notification.
   * @param {...*} args Additional values forwarded to the console.
   * @returns {string} The prefixed warning message.
   */
  static warn(warning, notify = false, ...args) {
    try {
      warning = `${CONSTANTS.MODULE_ID} | ${warning}`;
      if (notify) {
        ui.notifications?.warn(warning);
      }
      console.warn(warning.replace("<br>", "\n"), ...args);
    } catch (e) {
      console.error(e.message);
    }
    return warning;
  }

  /**
   * Print an object as an error on the console.
   * @param {...*} args The values to print.
   * @returns {Error} The generated error.
   */
  static errorObject(...args) {
    return this.error("", false, args);
  }

  /**
   * Print an error, optionally showing it as a notification.
   * @param {string} error The error message.
   * @param {boolean} [notify] Whether the error must be shown as a notification.
   * @param {...*} args Additional values forwarded to the console.
   * @returns {Error} The generated error.
   */
  static error(error, notify = true, ...args) {
    try {
      error = `${CONSTANTS.MODULE_ID} | ${error}`;
      if (notify) {
        ui.notifications?.error(error);
      }
      console.error(error.replace("<br>", "\n"), ...args);
    } catch (e) {
      console.error(e.message);
    }
    return new Error(error.replace("<br>", "\n"));
  }

  /**
   * Print an error, optionally showing a permanent notification.
   * @param {string} error The error message.
   * @param {boolean} [notify] Whether the error must be shown as a notification.
   * @param {...*} args Additional values forwarded to the console.
   * @returns {Error} The generated error.
   */
  static errorPermanent(error, notify = true, ...args) {
    try {
      error = `${CONSTANTS.MODULE_ID} | ${error}`;
      if (notify) {
        ui.notifications?.error(error, {
          permanent: true,
        });
      }
      console.error(error.replace("<br>", "\n"), ...args);
    } catch (e) {
      console.error(e.message);
    }
    return new Error(error.replace("<br>", "\n"));
  }

  /**
   * Print a message prefixed with the current timestamp.
   * @param {string} message The message to print.
   * @returns {void}
   */
  static timelog(message) {
    this.warn(Date.now(), message);
  }

  /**
   * Localize a translation key.
   * @param {string} key The translation key.
   * @returns {string} The localized string.
   */
  static i18n = (key) => {
    return game.i18n.localize(key)?.trim();
  };

  /**
   * Localize a translation key with interpolation data.
   * @param {string} key The translation key.
   * @param {object} [data] The interpolation data.
   * @returns {string} The localized string.
   */
  static i18nFormat = (key, data = {}) => {
    return game.i18n.format(key, data)?.trim();
  };

  // setDebugLevel = (debugText): void => {
  //   debugEnabled = { none: 0, warn: 1, debug: 2, all: 3 }[debugText] || 0;
  //   // 0 = none, warnings = 1, debug = 2, all = 3
  //   if (debugEnabled >= 3) CONFIG.debug.hooks = true;
  // };

  /**
   * Build the HTML content of a dialog warning.
   * @param {string} message The warning message.
   * @param {string} [icon] The CSS classes of the warning icon.
   * @returns {string} The HTML content of the dialog.
   */
  static dialogWarning(message, icon = "fas fa-exclamation-triangle") {
    return `<p class="${CONSTANTS.MODULE_ID}-dialog">
        <i style="font-size:3rem;" class="${icon}"></i><br><br>
        <strong style="font-size:1.2rem;">${CONSTANTS.MODULE_ID}</strong>
        <br><br>${message}
    </p>`;
  }
}
