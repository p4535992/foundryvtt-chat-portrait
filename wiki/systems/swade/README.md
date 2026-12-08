# Savage Worlds Adventure Edition (`swade`)

Chat Portrait supports the _Savage Worlds Adventure Edition_ system through
`src/scripts/portrait/systems/swade.js` and `src/styles/chat-portrait-style-swade.css`.

| Item                     | Value  |
| ------------------------ | ------ |
| Foundry Virtual Tabletop | 14.371 |
| Iconizer entries         | none   |
| Damage type entries      | none   |
| Weapon property entries  | none   |
| Verified                 | No     |

The system is not installed in the test lab, so no screenshot confirms the rendered result. The three
mappings are empty arrays: the module still adds the portrait, the player colour and the styling, but the
image replacer has no icon to resolve for this system.

## What is expected

- The portrait of the speaker replaces the avatar of the message header.
- The image replacer settings have no effect until the mapping is filled.

## How to verify it

1. Install the system and create a world with a character that owns a weapon.
2. Roll an attack, a trait test and a damage roll.
3. Note the labels that the system renders, then add the matching entries to
   `src/scripts/portrait/systems/swade.js` using the localized keys of the system.
4. Add the screenshots to `images/` and update this page, including the versions of Foundry and of the
   system.

## Related pages

- [Game systems](../README.md): the shared matching rules and the status of every system.
