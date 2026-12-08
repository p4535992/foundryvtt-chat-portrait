# Game systems

Chat Portrait supports eight game systems. The module resolves the configuration of the active system
in `src/scripts/portrait/systems.js`, which maps `game.system.id` to the matching file in
`src/scripts/portrait/systems/`, and loads the stylesheet `src/styles/chat-portrait-style-<id>.css`
next to the shared `src/styles/chat-portrait-core.css`.

Each system file can provide three mappings:

| Mapping                         | Used for                                                                             | Where the module renders it               |
| ------------------------------- | ------------------------------------------------------------------------------------ | ----------------------------------------- |
| `imageReplacerIconizer`         | Ability checks, saving throws, skills, tools, rest cards and other labelled messages | Icon prepended to the message label       |
| `imageReplacerDamageType`       | Damage types                                                                         | Icon row inserted after the message label |
| `imageReplacerWeaponProperties` | Weapon properties                                                                    | Same icon row as the damage types         |

An empty mapping is valid. The portraits, the colours and the styling keep working; only the icons are
missing. Entries whose `icon` is an empty string are placeholders: the module skips them because there is
no asset to render.

## Status

| System                                             | Stylesheet                                   | Iconizer entries | Damage types | Weapon properties | Verified                    |
| -------------------------------------------------- | -------------------------------------------- | ---------------: | -----------: | ----------------: | --------------------------- |
| [dnd5e](dnd5e/README.md)                           | `chat-portrait-style-dnd5e.css`              |               39 |           13 |     17 (no icons) | Foundry 14.371, dnd5e 6.1.2 |
| [pf2e](pf2e/README.md)                             | `chat-portrait-style-pf2e.css`               |               28 |           14 |                 — | Foundry 14.371, pf2e 8.7.2  |
| [a5e](a5e/README.md)                               | `chat-portrait-style-a5e.css`                |              124 |           14 |                28 | Not verified                |
| [swade](swade/README.md)                           | `chat-portrait-style-swade.css`              |                — |            — |                 — | Not verified                |
| [deltagreen](deltagreen/README.md)                 | `chat-portrait-style-deltagreen.css`         |                — |            — |                 — | Not verified                |
| [fallout](fallout/README.md)                       | `chat-portrait-style-fallout.css`            |                — |            — |                 — | Not verified                |
| [cyberpunk-red-core](cyberpunk-red-core/README.md) | `chat-portrait-style-cyberpunk-red-core.css` |                — |            — |                 — | Not verified                |
| [generic](generic/README.md)                       | `chat-portrait-style-generic.css`            |                — |            — |                 — | Not verified                |

"Not verified" means that the system is not installed in the test lab: the mapping and the stylesheet were
read from the source, but no screenshot confirms the rendered result. The counts are the entries declared
in each system file, not the entries that match a specific card.

## How the icons are matched

The image replacer compares the visible label of the message with the localized name of every entry:

- the comparison is case insensitive and ignores accents and punctuation;
- matching is word based, so `Strength` does not match `Strengthless`;
- the localized noise words `check`, `ability` and `skill` are dropped from both sides, so
  `Strength Ability Check` and `Strength` resolve to the same entry;
- the longest matching entry wins, so `Strength (Athletics) Check` resolves to the athletics icon and not
  to the strength one;
- the damage types and the weapon properties are searched in the text of the message content, not in the
  label, and the resulting row shows at most eight icons, in the order they appear in the text.

The damage type and weapon property icons therefore appear only when the message content contains the
localized name of the type or of the property. Systems that render the damage type as an icon, a tag or a
tooltip instead of a word cannot show that row; the [dnd5e](dnd5e/README.md) and [pf2e](pf2e/README.md)
pages report the measured behaviour.

## Settings that control these results

| Setting key                  | Default | Effect                                                          |
| ---------------------------- | ------- | --------------------------------------------------------------- |
| `useImageReplacer`           | off     | Enables the icon prepended to the message label                 |
| `useImageReplacerDamageType` | off     | Enables the damage type and weapon property icon row            |
| `hideSystemPortrait`         | on      | Hides the avatar drawn by the game system in the message header |
| `portraitSize`               | 36      | Size in pixels of the portrait                                  |
| `portraitSizeItem`           | 36      | Size in pixels of the icons of the image replacer               |
| `useUserColorAsBorderColor`  | on      | Uses the player colour as portrait border                       |

The settings are read when a message is rendered: a change applies to the messages rendered afterwards,
while the messages already on screen keep their appearance until the client is reloaded.

## Adding a system

1. Copy the structure of `src/scripts/portrait/systems/dnd5e.js` and translate the labels of the system
   configuration, never the English words.
2. Register the file in `src/scripts/portrait/systems.js`, in the `SYSTEMS.DATA` object.
3. Add `src/styles/chat-portrait-style-<id>.css` with the overrides that depend on the system markup, and
   keep the shared rules in `chat-portrait-core.css`.
4. Verify the result in a world of that system before documenting it here.
