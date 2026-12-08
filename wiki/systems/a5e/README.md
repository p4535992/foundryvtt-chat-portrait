# Adventurer's Guide to A5E (`a5e`)

Chat Portrait supports the _Adventurer's Guide to A5E_ system through
`src/scripts/portrait/systems/a5e.js` and `src/styles/chat-portrait-style-a5e.css`.

| Item                     | Value  |
| ------------------------ | ------ |
| Foundry Virtual Tabletop | 14.371 |
| Iconizer entries         | 124    |
| Damage type entries      | 14     |
| Weapon property entries  | 28     |
| Verified                 | No     |

The system is not installed in the test lab, so no screenshot confirms the rendered result. The mapping is
the largest of the module: it declares the abilities, the skills, the tools, the damage types and the weapon
properties of the system.

## What is expected

- The portrait of the speaker replaces the avatar of the message header.
- With `useImageReplacer` enabled, the icon of the matching entry is prepended to the label of the message.
- With `useImageReplacerDamageType` enabled, the damage type and weapon property icons are collected in a
  row after the label, but only when the message content contains the localized name of the type or of the
  property.

## How to verify it

1. Install the system and create a world with a character that owns a weapon and a spell.
2. Enable `useImageReplacer` and `useImageReplacerDamageType`.
3. Roll an ability check, a skill check, a saving throw and a weapon attack, then compare the labels with the
   entries of `src/scripts/portrait/systems/a5e.js`.
4. Add the screenshots to `images/` and update this page, including the versions of Foundry and of the
   system.

## Related pages

- [Game systems](../README.md): the shared matching rules and the status of every system.
