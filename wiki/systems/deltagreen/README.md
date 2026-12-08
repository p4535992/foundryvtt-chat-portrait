# Delta Green (`deltagreen`)

Chat Portrait supports the _Delta Green_ system through `src/scripts/portrait/systems/deltagreen.js` and
`src/styles/chat-portrait-style-deltagreen.css`.

| Item                     | Value  |
| ------------------------ | ------ |
| Foundry Virtual Tabletop | 14.371 |
| Iconizer entries         | none   |
| Damage type entries      | none   |
| Weapon property entries  | none   |
| Verified                 | No     |

The system is not installed in the test lab, so no screenshot confirms the rendered result. The stylesheet
was copied from the generic one and the three mappings are empty arrays: the module adds the portrait, the
player colour and the styling, and the image replacer has no icon to resolve.

## What is expected

- The portrait of the speaker replaces the avatar of the message header.
- The image replacer settings have no effect until the mapping is filled.

## How to verify it

1. Install the system and create a world with an agent that owns a weapon.
2. Roll a skill check, a sanity check and an attack.
3. Note the labels that the system renders, then add the matching entries to
   `src/scripts/portrait/systems/deltagreen.js` using the localized keys of the system.
4. Add the screenshots to `images/` and update this page, including the versions of Foundry and of the
   system.

## Related pages

- [Game systems](../README.md): the shared matching rules and the status of every system.
