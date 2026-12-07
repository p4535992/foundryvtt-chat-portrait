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
