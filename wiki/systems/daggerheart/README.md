# Daggerheart (`daggerheart`)

Chat Portrait supports the _Daggerheart_ system through the generic stylesheet
`src/styles/chat-portrait-style-generic.css`, with the shared rules of `src/styles/chat-portrait-core.css`,
because the system has no dedicated stylesheet yet.

| Item                     | Value              |
| ------------------------ | ------------------ |
| Foundry Virtual Tabletop | 14.371             |
| Game system              | daggerheart 2.13.5 |
| Chat Portrait            | 14.0.0             |
| Verified                 | Yes                |

The screenshot on this page was captured in the test lab with the settings listed in
[Reproducing these results](#reproducing-these-results).

## Portrait and message styling

The portrait of the speaker replaces the avatar of the message header, and the border keeps the player
colour. Daggerheart draws the sender name in uppercase and gives the message header no padding, so the
portrait sits on the left edge of the message and the player name stays on the line below the sender.

![Chat message with the portrait](images/chat-message.png)

Daggerheart renders no `.message-sender` element. The module styles that element only when it exists, so
the missing element no longer stops the decoration: the player name and the colours are applied anyway.

## Reproducing these results

The message comes from a world with a single actor of type `character` and a plain text message:

```js
const actor = await Actor.create({ name: "Lab Hero", type: "character", img: "icons/svg/mystery-man.svg" });
await ChatMessage.create({
    content: "<p>Daggerheart integration check</p>",
    speaker: ChatMessage.getSpeaker({ actor }),
});
```

The settings are the defaults:

| Setting              | Value        |
| -------------------- | ------------ |
| `hideSystemPortrait` | on (default) |
| `portraitSize`       | 36           |
| `portraitSizeItem`   | 36           |

## Related pages

- [Game systems](../README.md): how the module adapts to a system and the status of every system.
