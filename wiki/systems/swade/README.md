# Savage Worlds Adventure Edition (`swade`)

Chat Portrait supports the _Savage Worlds Adventure Edition_ system through
`src/styles/chat-portrait-style-swade.css`, with the shared rules of `src/styles/chat-portrait-core.css`.

| Item                     | Value  |
| ------------------------ | ------ |
| Foundry Virtual Tabletop | 14.371 |
| Verified                 | No     |

The system is not installed in the test lab, so no screenshot confirms the rendered result. The stylesheet
was read from the source.

## What is expected

- The portrait of the speaker replaces the avatar of the message header.
- The player colour is used for the portrait border and, when enabled, for the message background and
  border.
- The label of the message keeps the layout that swade renders.

## How to verify it

1. Install the system and create a world with a character that owns a weapon.
2. Roll a trait, a damage and a soak message.
3. Compare the header of the messages with the rules of `chat-portrait-style-swade.css`.
4. Add the screenshots to `images/` and update this page, including the versions of Foundry and of the
   system.

## Related pages

- [Game systems](../README.md): how the module adapts to a system and the status of every system.
