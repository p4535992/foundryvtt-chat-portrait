# Delta Green (`deltagreen`)

Chat Portrait supports the _Delta Green: The Role-Playing Game_ system through
`src/styles/chat-portrait-style-deltagreen.css`, with the shared rules of `src/styles/chat-portrait-core.css`.

| Item                     | Value            |
| ------------------------ | ---------------- |
| Foundry Virtual Tabletop | 14.371           |
| Game system              | deltagreen 2.0.1 |
| Chat Portrait            | 14.1.0           |
| Verified                 | Yes              |

The screenshot on this page was captured in the test lab with the settings listed in
[Reproducing these results](#reproducing-these-results).

## Portrait and message styling

The portrait of the speaker replaces the avatar of the message header, and the border keeps the player
colour. The message keeps the markup that Delta Green renders: the module adds the portrait, the player
name and the colours and leaves the rest of the card untouched.

![Chat message with the portrait](images/chat-message.png)

## Reproducing these results

The message comes from a world with a single agent and a plain text message:

```js
const actor = await Actor.create({ name: "Lab Hero", type: "agent", img: "icons/svg/mystery-man.svg" });
await ChatMessage.create({
    content: "<p>Delta Green integration check</p>",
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
