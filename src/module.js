/**
 * Register the module lifecycle with Foundry.
 * @module
 */

import "./styles/module.scss";
import "./styles/chat-portrait-settings.css";
import "./styles/chat-portrait-style-a5e.css";
import "./styles/chat-portrait-style-cyberpunk-red-core.css";
import "./styles/chat-portrait-style-deltagreen.css";
import "./styles/chat-portrait-style-fallout.css";
import "./styles/chat-portrait-style-generic.css";
import "./styles/chat-portrait-style-dnd5e.css";
import "./styles/chat-portrait-style-pf2e.css";
import "./styles/chat-portrait-style-swade.css";
import "./styles/dd.css";
// The shared layout is imported last so it wins over the legacy per-system copies.
import "./styles/chat-portrait-core.css";
import { registerHooks } from "./scripts/hooks/index.js";

registerHooks();
