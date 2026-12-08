# Generic fallback (`generic`)

Chat Portrait uses `src/scripts/portrait/systems/generic.js` and
`src/styles/chat-portrait-style-generic.css` for every system that has no dedicated file.

| Item                     | Value  |
| ------------------------ | ------ |
| Foundry Virtual Tabletop | 14.371 |
| Iconizer entries         | none   |
| Damage type entries      | none   |
| Weapon property entries  | none   |
| Verified                 | No     |

The file declares an empty `SYSTEM_ID` and three empty mappings. It is the fallback of the module: the
public API returns `generic` as the system identifier whenever the active system has no dedicated
configuration (`retrieveSystemId()` in `src/scripts/portrait-api.js`), so the elements added to a message of
an unsupported system carry the `generic` suffix and `chat-portrait-style-generic.css` provides their layout.

## What is expected

- The portrait, the player colour and the shared styling come from `chat-portrait-core.css`.
- The image replacer settings have no effect until a mapping is filled.

## How to verify it

1. Install a system without a dedicated file, or create a world with the `generic` identifier.
2. Roll a message that the system renders with a label and a dice roll.
3. Note the labels, then decide whether the system deserves a dedicated file with its own mapping.
4. Add the screenshots to `images/` and update this page, including the versions of Foundry and of the
   system.

## Related pages

- [Game systems](../README.md): the shared matching rules and the status of every system.
