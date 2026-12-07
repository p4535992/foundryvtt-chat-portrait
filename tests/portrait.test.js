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
import { ChatPortrait } from "../src/scripts/portrait/ChatPortrait.js";
import { ChatLink } from "../src/scripts/portrait/Chatlink.js";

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

  for (const id of ["a5e", "dnd5e", "pf2e", "swade"]) {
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
  for (const system of ["a5e", "dnd5e", "generic", "pf2e", "swade"]) {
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

  ChatLink.controlToken({}, {}, token, false);
  assert.deepEqual(calls, [["control", { releaseOthers: true }]]);

  calls.length = 0;
  ChatLink.controlToken({}, {}, token, true);
  assert.deepEqual(calls, [["control", { releaseOthers: false }]]);

  // A control-click on an already controlled token releases it.
  calls.length = 0;
  token.controlled = true;
  ChatLink.controlToken({}, {}, token, true);
  assert.deepEqual(calls, [["release"]]);

  // A plain click always controls the token and releases the others.
  calls.length = 0;
  ChatLink.controlToken({}, {}, token, false);
  assert.deepEqual(calls, [["control", { releaseOthers: true }]]);
});
