/**
 * Exercise the Chat Portrait integration with the template lifecycle and resources.
 * @module
 */

import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { readStaticResource } from "../build/build.js";
import { PROJECT_ROOT, readManifest } from "../build/config.js";
import { moduleApi } from "../src/scripts/api.js";
import { MODULE_ID } from "../src/scripts/constants.js";
import CONSTANTS from "../src/scripts/portrait/constants.js";
import { ChatPortrait } from "../src/scripts/portrait/chat-portrait.js";
import { ChatLink } from "../src/scripts/portrait/chat-link.js";
import { ImageReplacer } from "../src/scripts/portrait/image-replacer.js";

test("portrait macros use the saved mappings and resolve supported and unknown game systems", async (t) => {
  const values = new Map();
  const previous = globalThis.game;
  globalThis.game = {
    system: { id: "dnd5e" },
    settings: {
      get: (namespace, key) => values.get(`${namespace}.${key}`),
      set: async (namespace, key, value) => {
        values.set(`${namespace}.${key}`, value);
        return value;
      },
    },
  };
  t.after(() => {
    if (previous === undefined) delete globalThis.game;
    else globalThis.game = previous;
  });

  for (const id of ["a5e", "cyberpunk-red-core", "deltagreen", "dnd5e", "fallout", "pf2e", "swade"]) {
    globalThis.game.system.id = id;
    assert.equal(moduleApi.retrieveSystemId(), id);
  }
  globalThis.game.system.id = "dnd5e";
  assert.ok(moduleApi.imageReplacerDamageType.length > 0);
  for (const suffix of ["DamageType", "WeaponProperties", "Iconizer"]) {
    const key = `imageReplacer${suffix}`;
    const mapping = JSON.stringify([{ name: "Test", icon: "icons/example.svg" }]);
    await moduleApi[`setImageReplacer${suffix}`](mapping);
    assert.equal(values.get(`${MODULE_ID}.${key}`), mapping);
    assert.equal(moduleApi[key], mapping);
  }
  assert.equal(values.get(`${MODULE_ID}.preconfiguredSystem`), true);
  globalThis.game.system.id = "unknown-system";
  assert.equal(moduleApi.retrieveSystemId(), "generic");
});

test("flagged portraits and out-of-character avatars keep their existing precedence", (t) => {
  const previous = globalThis.CONST;
  const previousGame = globalThis.game;
  globalThis.CONST = { CHAT_MESSAGE_STYLES: { OTHER: 0, IC: 2, OOC: 1, EMOTE: 3 } };
  const author = { id: "player", avatar: "user/avatar.webp" };
  globalThis.game = { users: new Map([[author.id, author]]) };
  t.after(() => {
    if (previous === undefined) delete globalThis.CONST;
    else globalThis.CONST = previous;
    if (previousGame === undefined) delete globalThis.game;
    else globalThis.game = previousGame;
  });
  const message = { author, speaker: {}, flags: { [MODULE_ID]: { src: "actors/portrait.webp" } }, style: 2 };
  assert.equal(ChatPortrait.loadImagePathForChatMessage({ message }), "actors/portrait.webp");
  message.style = 1;
  assert.equal(ChatPortrait.loadImagePathForChatMessage({ message }), author.avatar);
});

test("a speaker without a token or an actor falls back to the author avatar (issue #48)", (t) => {
  const previous = { CONST: globalThis.CONST, game: globalThis.game };
  globalThis.CONST = { CHAT_MESSAGE_STYLES: { OTHER: 0, IC: 2, OOC: 1, EMOTE: 3 } };
  const author = { id: "player", avatar: "user/avatar.webp" };
  globalThis.game = {
    users: new Map([[author.id, author]]),
    settings: { get: () => undefined },
  };
  t.after(() => {
    if (previous.CONST === undefined) delete globalThis.CONST;
    else globalThis.CONST = previous.CONST;
    if (previous.game === undefined) delete globalThis.game;
    else globalThis.game = previous.game;
  });
  // A Gamemaster typing without a token: the speaker carries only an alias.
  const message = { author, speaker: { alias: "Gamemaster" }, style: 2 };
  assert.equal(ChatPortrait.loadImagePathForChatMessage({ message }), author.avatar);
  // A User without a custom avatar keeps the default portrait.
  author.avatar = CONSTANTS.DEF_TOKEN_IMG_PATH;
  assert.equal(ChatPortrait.loadImagePathForChatMessage({ message }), CONSTANTS.DEF_TOKEN_IMG_PATH);
});

test("a message content of whitespace only is treated as empty (issue #64)", () => {
  // dnd5e 6.x renders attack, spell and feature cards as an empty shell before filling them.
  assert.equal(ChatPortrait.hasMessageContentText("\n        \n    "), false);
  assert.equal(ChatPortrait.hasMessageContentText(""), false);
  assert.equal(ChatPortrait.hasMessageContentText(undefined), false);
  assert.equal(ChatPortrait.hasMessageContentText("Longsword\nAttack"), true);
});

test("a message without a token uses the prototype token art when Use Token Image is enabled (issue #60)", (t) => {
  const previous = { CONST: globalThis.CONST, game: globalThis.game };
  globalThis.CONST = { CHAT_MESSAGE_STYLES: { OTHER: 0, IC: 2, OOC: 1, EMOTE: 3 } };
  const author = { id: "player", avatar: "user/avatar.webp" };
  const actor = {
    id: "actor",
    type: "character",
    img: "actors/actor.webp",
    // Foundry 14 removed the deprecated actor.token accessor, so only the prototype token carries the art.
    token: null,
    prototypeToken: { texture: { src: "tokens/prototype.webp" } },
  };
  globalThis.game = {
    users: new Map([[author.id, author]]),
    actors: new Map([[actor.id, actor]]),
    settings: { get: (_namespace, key) => (key === "useTokenImage" ? true : undefined) },
  };
  t.after(() => {
    if (previous.CONST === undefined) delete globalThis.CONST;
    else globalThis.CONST = previous.CONST;
    if (previous.game === undefined) delete globalThis.game;
    else globalThis.game = previous.game;
  });
  // An actor-sheet card carries the actor only, without the token of the speaker.
  const message = { author, speaker: { actor: actor.id, alias: "Rowan" }, style: 2 };
  assert.equal(ChatPortrait.loadImagePathForChatMessage({ message }), "tokens/prototype.webp");
  globalThis.game.settings.get = (_namespace, key) => (key === "useTokenImage" ? false : undefined);
  assert.equal(ChatPortrait.loadImagePathForChatMessage({ message }), "actors/actor.webp");
});

test("all eight languages build with the stored Chat Portrait setting keys", async () => {
  const manifest = readManifest();
  const languages = manifest.languages.map(({ lang }) => lang).sort();
  assert.deepEqual(languages, ["de", "en", "es", "fr", "it", "ja", "ko", "pt-BR"]);
  for (const { path: filename } of manifest.languages) {
    const file = path.join(PROJECT_ROOT, "src", filename);
    const translations = JSON.parse(await readStaticResource(file, { moduleId: MODULE_ID }));
    assert.deepEqual(Object.keys(translations), [MODULE_ID]);
    assert.ok(translations[MODULE_ID]["portrait-size-s"]);
  }
  const styles = await fs.readFile(path.join(PROJECT_ROOT, "src", "module.js"), "utf8");
  for (const system of ["a5e", "cyberpunk-red-core", "deltagreen", "dnd5e", "fallout", "generic", "pf2e", "swade"]) {
    assert.ok(styles.includes(`"./styles/chat-portrait-style-${system}.css"`));
  }
});

test("the public ChatPortraitEnabled hook can veto a new message before rendering", (t) => {
  const previous = { game: globalThis.game, Hooks: globalThis.Hooks };
  const message = { speaker: { alias: "Rowan" } };
  // The render hook now provides a DOM element, so the fixture only exposes the element API used before the veto.
  const html = { querySelectorAll: () => [] };
  const context = { message, alias: "Rowan" };
  let called = false;
  globalThis.game = { system: { id: "dnd5e" } };
  globalThis.Hooks = {
    call(name, doc, element, speaker) {
      called = true;
      assert.equal(name, "ChatPortraitEnabled");
      assert.equal(doc, message);
      assert.equal(element, html);
      assert.equal(speaker, context);
      return false;
    },
  };
  t.after(() => {
    for (const [key, value] of Object.entries(previous)) {
      if (value === undefined) delete globalThis[key];
      else globalThis[key] = value;
    }
  });
  assert.equal(ChatPortrait.onRenderChatMessage(message, html, context), html);
  assert.equal(called, true);
});
test("the chat log is resolved from the sidebar chat and scrolled only near the bottom", (t) => {
  const previous = globalThis.ui;
  const scrolled = [];
  const log = {
    scrollHeight: 1000,
    clientHeight: 500,
    scrollTop: 500,
    scrollTo: (options) => scrolled.push(options),
  };
  const chatElement = { matches: () => false, querySelector: (selector) => (selector === ".chat-log" ? log : null) };
  globalThis.ui = { chat: { element: chatElement } };
  t.after(() => {
    if (previous === undefined) delete globalThis.ui;
    else globalThis.ui = previous;
  });

  // The v14 chat log is an <ol class="chat-log"> inside the chat application, not an #chat-log element.
  assert.equal(ChatPortrait.getLogElement(), log);
  assert.equal(ChatPortrait.getLogElement({ element: chatElement }), log);
  const directLog = { ...chatElement, matches: () => true };
  assert.equal(ChatPortrait.getLogElement({ element: directLog }), directLog);
  assert.equal(ChatPortrait.getLogElement({ element: { matches: () => false, querySelector: () => null } }), null);

  assert.equal(ChatPortrait.shouldScrollToBottom(log), true);
  ChatPortrait.scrollChatToBottom();
  assert.deepEqual(scrolled, [{ behavior: "smooth", top: 1000 }]);

  // A reader who scrolled away from the bottom keeps the current position.
  log.scrollTop = 0;
  assert.equal(ChatPortrait.shouldScrollToBottom(log), false);
  ChatPortrait.scrollChatToBottom();
  assert.deepEqual(scrolled, [{ behavior: "smooth", top: 1000 }]);
});

test("the chat log helpers tolerate a missing chat application", (t) => {
  const previous = globalThis.ui;
  delete globalThis.ui;
  t.after(() => {
    if (previous !== undefined) globalThis.ui = previous;
  });
  assert.equal(ChatPortrait.getLogElement(), null);
  assert.equal(ChatPortrait.getLogElement({ element: null }), null);
  assert.equal(ChatPortrait.getLogElement({}), null);
  assert.doesNotThrow(() => ChatPortrait.scrollChatToBottom());
});

test("a message whose author is gone is reported once and never notifies the chat", (t) => {
  const previous = { game: globalThis.game, ui: globalThis.ui, warn: console.warn };
  const values = new Map([[`${MODULE_ID}.displaySetting`, "allCards"]]);
  const notifications = [];
  const warnings = [];
  globalThis.game = {
    settings: { get: (namespace, key) => values.get(`${namespace}.${key}`) },
    users: new Map(),
  };
  globalThis.ui = { notifications: { error: (message) => notifications.push(message) } };
  console.warn = (...args) => warnings.push(args);
  t.after(() => {
    for (const [key, value] of Object.entries(previous)) {
      if (key === "warn") console.warn = value;
      else if (value === undefined) delete globalThis[key];
      else globalThis[key] = value;
    }
    ChatPortrait.warnedMissingAuthor = false;
  });

  // The author cannot be resolved, so the styling is skipped without a toast for every rendered message.
  assert.equal(ChatPortrait.shouldOverrideMessageStyling({ author: { id: "deleted" } }), false);
  assert.equal(ChatPortrait.warnedMissingAuthor, true);
  assert.equal(warnings.length, 1);
  assert.equal(ChatPortrait.shouldOverrideMessageStyling({ author: { id: "deleted" } }), false);
  assert.equal(warnings.length, 1);
  assert.deepEqual(notifications, []);
});

test("the author colour is read from the resolved User and tolerates a missing author", (t) => {
  const previous = globalThis.game;
  const author = { id: "player", color: "#123456" };
  globalThis.game = { users: new Map([[author.id, author]]) };
  t.after(() => {
    if (previous === undefined) delete globalThis.game;
    else globalThis.game = previous;
  });

  assert.equal(ChatPortrait.getUserColor({ author }), "#123456");
  assert.equal(ChatPortrait.getUserColor({ author: { id: "player" } }), "#123456");
  assert.equal(ChatPortrait.getUserColor({ author: { id: "unknown" } }), "");
  assert.equal(ChatPortrait.getUserColor({}), "");
  assert.equal(ChatPortrait.getUserColor(undefined), "");
});

test("controlling a speaker token uses the v14 controlled accessor and control options", () => {
  const calls = [];
  const token = {
    controlled: false,
    control: (options) => calls.push(["control", options]),
    release: () => calls.push(["release"]),
  };

  ChatLink.controlToken(token, false);
  assert.deepEqual(calls, [["control", { releaseOthers: true }]]);

  calls.length = 0;
  ChatLink.controlToken(token, true);
  assert.deepEqual(calls, [["control", { releaseOthers: false }]]);

  // A control-click on an already controlled token releases it.
  calls.length = 0;
  token.controlled = true;
  ChatLink.controlToken(token, true);
  assert.deepEqual(calls, [["release"]]);

  // A plain click always controls the token and releases the others.
  calls.length = 0;
  ChatLink.controlToken(token, false);
  assert.deepEqual(calls, [["control", { releaseOthers: true }]]);
});

/**
 * Build a minimal element tree for the sender text helpers.
 * @param {...(string|object)} children Text values or nested fake elements.
 * @returns {object} A fake element exposing `childNodes`, `hasChildNodes` and `text`.
 */
function createFakeElement(...children) {
  const nodes = children.map((child) => (typeof child === "string" ? { nodeType: 3, wholeText: child } : child));
  // Replacement nodes inherit the parent, so a redrawn sender can be replaced again.
  const parentNode = {
    replaceChild: (replacement, current) => {
      nodes[nodes.indexOf(current)] = replacement;
      replacement.parentNode = parentNode;
    },
  };
  const element = {
    childNodes: nodes,
    isConnected: true,
    hasChildNodes: () => nodes.length > 0,
    text: () => nodes.map((node) => (node.nodeType === 3 ? node.wholeText : node.text())).join(""),
  };
  for (const node of nodes) {
    if (node.nodeType === 3) {
      node.parentNode = parentNode;
    }
  }
  return element;
}

test("the use token name setting replaces the displayed sender with the token name", (t) => {
  const previousNode = globalThis.Node;
  const previousDocument = globalThis.document;
  const previousObserver = globalThis.MutationObserver;
  const getTokenNameFromSpeaker = ChatPortrait.getTokenNameFromSpeaker;
  const getActorNameFromSpeaker = ChatPortrait.getActorNameFromSpeaker;
  const getPrototypeTokenNameFromSpeaker = ChatPortrait.getPrototypeTokenNameFromSpeaker;
  let watched = null;
  globalThis.Node = { TEXT_NODE: 3 };
  globalThis.document = { createTextNode: (text) => ({ nodeType: 3, wholeText: text }) };
  globalThis.MutationObserver = class {
    constructor(callback) {
      this.callback = callback;
      this.disconnected = false;
      watched = this;
    }

    observe() {}

    disconnect() {
      this.disconnected = true;
    }
  };
  t.after(() => {
    if (previousNode === undefined) delete globalThis.Node;
    else globalThis.Node = previousNode;
    if (previousDocument === undefined) delete globalThis.document;
    else globalThis.document = previousDocument;
    if (previousObserver === undefined) delete globalThis.MutationObserver;
    else globalThis.MutationObserver = previousObserver;
    ChatPortrait.getTokenNameFromSpeaker = getTokenNameFromSpeaker;
    ChatPortrait.getActorNameFromSpeaker = getActorNameFromSpeaker;
    ChatPortrait.getPrototypeTokenNameFromSpeaker = getPrototypeTokenNameFromSpeaker;
  });

  ChatPortrait.getTokenNameFromSpeaker = () => "Cultist Token";
  ChatPortrait.getActorNameFromSpeaker = () => "Cultist (Linked NPC)";
  ChatPortrait.getPrototypeTokenNameFromSpeaker = () => "Cultist";

  // Foundry renders the message alias, so the alias is what must be replaced.
  const aliased = createFakeElement("Alcolyte");
  ChatPortrait.replaceSenderWithTokenName(aliased, { message: { speaker: { alias: "Alcolyte" } } });
  assert.equal(aliased.text(), "Cultist Token");

  // Some systems render the Actor name in the sender element instead.
  const actorNamed = createFakeElement("Cultist (Linked NPC)");
  ChatPortrait.replaceSenderWithTokenName(actorNamed, { message: { speaker: { alias: "Cultist (Linked NPC)" } } });
  assert.equal(actorNamed.text(), "Cultist Token");

  // Nested text nodes are walked recursively.
  const nested = createFakeElement("prefix ", createFakeElement("Alcolyte"));
  ChatPortrait.replaceSenderWithTokenName(nested, { message: { speaker: { alias: "Alcolyte" } } });
  assert.equal(nested.text(), "prefix Cultist Token");

  // A sender already showing the token name, or only a partial match, is left untouched.
  const alreadyTokenName = createFakeElement("Cultist Token");
  ChatPortrait.replaceSenderWithTokenName(alreadyTokenName, { message: { speaker: { alias: "Cultist Token" } } });
  assert.equal(alreadyTokenName.text(), "Cultist Token");

  const partial = createFakeElement("Cultist Token 2");
  ChatPortrait.replaceSenderWithTokenName(partial, { message: { speaker: { alias: "Cultist" } } });
  assert.equal(partial.text(), "Cultist Token 2");

  // A system that redraws the sender after the render hook must not undo the replacement.
  const redrawn = createFakeElement("Alcolyte");
  ChatPortrait.replaceSenderWithTokenName(redrawn, { message: { speaker: { alias: "Alcolyte" } } });
  assert.equal(redrawn.text(), "Cultist Token");
  assert.ok(watched, "the redraw watcher must observe the sender");
  redrawn.childNodes[0].wholeText = "Alcolyte";
  watched.callback();
  assert.equal(redrawn.text(), "Cultist Token");
  assert.equal(watched.disconnected, false);
  // A redraw without the displayed name leaves the sender alone and keeps watching.
  watched.callback();
  assert.equal(redrawn.text(), "Cultist Token");
  assert.equal(watched.disconnected, false);

  // A missing element, speaker or token name never throws.
  ChatPortrait.replaceSenderWithTokenName(null, { message: { speaker: { alias: "Alcolyte" } } });
  ChatPortrait.replaceSenderWithTokenName(createFakeElement("Alcolyte"), {});
  ChatPortrait.getTokenNameFromSpeaker = () => "";
  const withoutTokenName = createFakeElement("Alcolyte");
  ChatPortrait.replaceSenderWithTokenName(withoutTokenName, { message: { speaker: { alias: "Alcolyte" } } });
  assert.equal(withoutTokenName.text(), "Alcolyte");

  // The helper reports how many text nodes it replaced and ignores an empty match.
  assert.equal(ChatPortrait.replaceMatchingTextNodes(createFakeElement("A", "A"), "A", "B"), 2);
  assert.equal(ChatPortrait.replaceMatchingTextNodes(createFakeElement("A"), "", "B"), 0);
  assert.equal(ChatPortrait.replaceMatchingTextNodes(null, "A", "B"), 0);
});
test("the image replacer matches localized names by word and prefers the most specific entry", (t) => {
  const previous = globalThis.game;
  const translations = {
    "chat-portrait.labels.check": "check",
    "chat-portrait.labels.ability": "ability",
    "chat-portrait.labels.skill": "skill",
    "chat-portrait.labels.checkEN": "check",
    "chat-portrait.labels.abilityEN": "ability",
    "chat-portrait.labels.skillEN": "skill",
    "DND5E.AbilityStr": "Strength",
    "DND5E.SkillAth": "Athletics",
    "DND5E.DAMAGE.Type.Fire": "Fire",
    "DND5E.DAMAGE.Type.Slashing": "Slashing",
    "DND5E.DAMAGE.Type.Acid": "Acid",
  };
  globalThis.game = {
    system: { id: "dnd5e" },
    i18n: { lang: "en", localize: (key) => translations[key] ?? key },
  };
  t.after(() => {
    if (previous === undefined) delete globalThis.game;
    else globalThis.game = previous;
  });

  const iconizer = [
    { name: "DND5E.AbilityStr", icon: "strength.svg" },
    { name: "DND5E.SkillAth", icon: "athletics.svg" },
  ];
  // The check keyword and the case of the message text never prevent the match.
  assert.equal(ImageReplacer.resolve({ iconizer, name: "Athletics Check" }).iconMainReplacer, "athletics.svg");
  assert.equal(ImageReplacer.resolve({ iconizer, name: "STRENGTH" }).iconMainReplacer, "strength.svg");
  assert.equal(ImageReplacer.resolve({ iconizer, name: "Athletics" }).iconMainReplacer, "athletics.svg");
  assert.equal(ImageReplacer.resolve({ iconizer, name: "Longsword" }).iconMainReplacer, "");

  // A word inside a longer word is not a match.
  const damageType = [
    { name: "DND5E.DAMAGE.Type.Acid", icon: "acid.svg" },
    { name: "DND5E.DAMAGE.Type.Fire", icon: "fire.svg" },
  ];
  assert.deepEqual(ImageReplacer.resolve({ damageType, name: "Acidity" }).iconsDamageType, []);

  // The icons follow the order of the text and are never duplicated.
  const resolved = ImageReplacer.resolve({
    damageType: [
      { name: "DND5E.DAMAGE.Type.Fire", icon: "fire.svg" },
      { name: "DND5E.DAMAGE.Type.Slashing", icon: "slashing.svg" },
    ],
    name: "Longsword",
    content: "1d8 + 3 Slashing plus 1d6 Fire, and again Fire",
  });
  assert.deepEqual(resolved.iconsDamageType, ["slashing.svg", "fire.svg"]);

  // The most specific entry wins over the generic one and the mapping is cached per array.
  const specific = [
    { name: "DND5E.AbilityStr", icon: "strength.svg" },
    { name: "DND5E.SkillAth", icon: "athletics.svg" },
  ];
  assert.equal(ImageReplacer.index(specific), ImageReplacer.index(specific));
  assert.equal(ImageReplacer.resolve({ iconizer: specific, name: "Athletics" }).iconMainReplacer, "athletics.svg");

  // Entries without an icon, and mappings saved by a macro as a serialized array, are supported.
  assert.deepEqual(
    ImageReplacer.resolve({ weaponProperties: [{ name: "DND5E.ITEM.Property.Heavy", icon: "" }], content: "Heavy" })
      .iconsWeaponProperties,
    [],
  );
  assert.deepEqual(
    ImageReplacer.resolve({
      damageType: JSON.stringify([{ name: "DND5E.DAMAGE.Type.Fire", icon: "fire.svg" }]),
      content: "Fire",
    }).iconsDamageType,
    ["fire.svg"],
  );

  // A different language rebuilds the index with the new localized names.
  translations["DND5E.SkillAth"] = "Atletica";
  globalThis.game.i18n.lang = "it";
  assert.equal(ImageReplacer.resolve({ iconizer, name: "Atletica" }).iconMainReplacer, "athletics.svg");
  assert.equal(ImageReplacer.resolve({ iconizer, name: "Athletics" }).iconMainReplacer, "");
});
