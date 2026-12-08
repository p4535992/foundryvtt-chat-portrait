# Generic fallback (`generic`)

Chat Portrait uses `src/styles/chat-portrait-style-generic.css`, with the shared rules of
`src/styles/chat-portrait-core.css`, for every system that has no dedicated stylesheet.

| Item                     | Value  |
| ------------------------ | ------ |
| Foundry Virtual Tabletop | 14.371 |
| Verified                 | No     |

The module returns `generic` as the system identifier whenever the active system is not listed in
`SUPPORTED_SYSTEMS` (`retrieveSystemId()` in `src/scripts/portrait-api.js`), so the elements added to a
message of an unsupported system carry the `generic` suffix and `chat-portrait-style-generic.css` provides
their layout.

## What is expected

- The portrait, the player colour and the shared styling come from `chat-portrait-core.css`.
- The message keeps the markup that the game system renders.

## How to verify it

1. Install a system without a dedicated stylesheet.
2. Roll a message that the system renders with a header and a dice roll.
3. Compare the header of the message with the rules of `chat-portrait-style-generic.css`.
4. Add the screenshots to `images/` and update this page, including the versions of Foundry and of the
   system.

## Related pages

- [Game systems](../README.md): how the module adapts to a system and the status of every system.
