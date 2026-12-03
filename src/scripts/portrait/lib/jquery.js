/** Provide jQuery for the imported portrait renderer without changing Foundry globals. */
import createJQuery from "./jquery-factory.js";

/** @type {any} */
const $ = globalThis.jQuery?.fn?.hover ? globalThis.jQuery : globalThis.window && createJQuery(window, true);
export default $;
