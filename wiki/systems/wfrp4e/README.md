# Warhammer Fantasy Roleplay 4th / 5th Edition (`wfrp4e`)

Chat Portrait supports the _Warhammer Fantasy Roleplay 4th / 5th Edition_ system through the generic
stylesheet `src/styles/chat-portrait-style-generic.css`, with the shared rules of
`src/styles/chat-portrait-core.css`, because the system has no dedicated stylesheet yet.

| Item                     | Value         |
| ------------------------ | ------------- |
| Foundry Virtual Tabletop | 14.371        |
| Game system              | wfrp4e 10.2.1 |
| Chat Portrait            | 14.1.0        |
| Verified                 | No            |

The system is installed in the test lab, but Foundry does not offer the **Launch World** control for it:
`wfrp4e` requires the `warhammer-lib` module, which is not part of the lab payload and cannot be installed
without network access. No screenshot confirms the rendered result yet.

## What is expected

- The portrait of the speaker replaces the avatar of the message header.
- The player colour is used for the portrait border and, when enabled, for the message background and
  border.
- The label of the message keeps the layout that wfrp4e renders.

## How to verify it

1. Install the `warhammer-lib` module and create a world with a character that owns a weapon.
2. Roll a characteristic test, a skill test and a weapon attack.
3. Compare the header of the messages with the shared rules of `chat-portrait-core.css`.
4. Add the screenshots to `images/` and update this page, including the versions of Foundry and of the
   system.

## Related pages

- [Game systems](../README.md): how the module adapts to a system and the status of every system.
