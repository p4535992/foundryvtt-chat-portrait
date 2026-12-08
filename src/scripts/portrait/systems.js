/**
 * Game systems the module ships a stylesheet for.
 *
 * Every class added by the module carries the game system id as a suffix (for example
 * `chat-portrait-message-portrait-dnd5e`), so a system without its own stylesheet falls back
 * to the generic one.
 * @module
 */

/** Supported game system identifiers. */
export const SUPPORTED_SYSTEMS = [
  "a5e",
  "cyberpunk-red-core",
  "deltagreen",
  "dnd5e",
  "fallout",
  "generic",
  "pf2e",
  "swade",
];
