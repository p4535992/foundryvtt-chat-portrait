# Game systems

Chat Portrait adds a portrait to the chat messages of eight game systems. The module resolves the active
system in `src/scripts/portrait/systems.js`, which lists the identifiers that ship a stylesheet, and loads
`src/styles/chat-portrait-style-<id>.css` next to the shared `src/styles/chat-portrait-core.css`.

A system that is not in the list uses the `generic` identifier and `chat-portrait-style-generic.css`: the
portrait, the colours and the shared layout keep working, only the system-specific overrides are missing.

## Status

| System                                             | Stylesheet                                   | Verified                    |
| -------------------------------------------------- | -------------------------------------------- | --------------------------- |
| [dnd5e](dnd5e/README.md)                           | `chat-portrait-style-dnd5e.css`              | Foundry 14.371, dnd5e 6.1.2 |
| [pf2e](pf2e/README.md)                             | `chat-portrait-style-pf2e.css`               | Foundry 14.371, pf2e 8.7.2  |
| [a5e](a5e/README.md)                               | `chat-portrait-style-a5e.css`                | Not verified                |
| [swade](swade/README.md)                           | `chat-portrait-style-swade.css`              | Not verified                |
| [deltagreen](deltagreen/README.md)                 | `chat-portrait-style-deltagreen.css`         | Not verified                |
| [fallout](fallout/README.md)                       | `chat-portrait-style-fallout.css`            | Not verified                |
| [cyberpunk-red-core](cyberpunk-red-core/README.md) | `chat-portrait-style-cyberpunk-red-core.css` | Not verified                |
| [generic](generic/README.md)                       | `chat-portrait-style-generic.css`            | Not verified                |

"Not verified" means that the system is not installed in the test lab: the stylesheet was read from the
source, but no screenshot confirms the rendered result.

## What the module adds to a message

- the portrait of the speaker, prepended to the message header;
- the player colour as portrait border and, when enabled, as message background and border;
- the player name and the whisper, blind and self tags, when enabled;
- the `chat-portrait-hide-system-portrait` class, which hides the avatar drawn by the game system.

The module never rewrites the text of a card and never replaces the images that the system draws in the
message content. The icons of abilities, skills, attacks, damage types and weapon properties belong to the
game system.

## Settings that control these results

| Setting key                 | Default | Effect                                                          |
| --------------------------- | ------- | --------------------------------------------------------------- |
| `hideSystemPortrait`        | on      | Hides the avatar drawn by the game system in the message header |
| `portraitSize`              | 36      | Size in pixels of the portrait                                  |
| `portraitSizeItem`          | 36      | Size in pixels of the other images of the message               |
| `useUserColorAsBorderColor` | on      | Uses the player colour as portrait border                       |
| `useTokenImage`             | off     | Uses the token art instead of the actor art                     |
| `useAvatarImage`            | off     | Uses the player avatar for the messages of a player             |

The settings are read when a message is rendered: a change applies to the messages rendered afterwards,
while the messages already on screen keep their appearance until the client is reloaded.

## Adding a system

1. Add `src/styles/chat-portrait-style-<id>.css` with the overrides that depend on the system markup, and
   keep the shared rules in `chat-portrait-core.css`.
2. Add the identifier to `SUPPORTED_SYSTEMS` in `src/scripts/portrait/systems.js`.
3. Verify the result in a world of that system before documenting it here.
