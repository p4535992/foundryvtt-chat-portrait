/**
 * Expose the Chat Portrait settings and system integration to macros.
 * @module
 */

import { SUPPORTED_SYSTEMS } from "./portrait/systems.js";

/** Chat Portrait settings and system integrations exposed to macros. */
export class PortraitApi {
  /** Return the supported game system ID or the generic fallback. */
  retrieveSystemId() {
    const systemId = game.system.id;
    return SUPPORTED_SYSTEMS.includes(systemId) ? systemId : "generic";
  }
}
