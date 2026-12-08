// ↓ IMPORT SYSTEMS HERE ↓
import a5e from "./systems/a5e.js";
import cyberpunkRedCore from "./systems/cyberpunk-red-core.js";
import deltagreen from "./systems/deltagreen.js";
import dnd5e from "./systems/dnd5e.js";
import fallout from "./systems/fallout.js";
import generic from "./systems/generic.js";
import pf2e from "./systems/pf2e.js";
import swade from "./systems/swade.js";
// ↑ IMPORT SYSTEMS HERE ↑
/**
 * NOTE: YOUR PULL REQUEST WILL NOT BE ACCEPTED IF YOU DO NOT
 * FOLLOW THE CONVENTION IN THE D&D 5E SYSTEM FILE
 */
export const SYSTEMS = {
  /**
   * The system specific configuration of the active game system.
   * @returns {object|undefined} The configuration of the active system, when supported.
   */
  get DATA() {
    return {
      // ↓ ADD SYSTEMS HERE ↓
      a5e,
      "cyberpunk-red-core": cyberpunkRedCore,
      deltagreen,
      dnd5e,
      fallout,
      generic,
      pf2e,
      swade,
      // ↑ ADD SYSTEMS HERE ↑
    }?.[game.system.id];
  },
};
