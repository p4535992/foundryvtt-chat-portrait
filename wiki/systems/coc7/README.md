# Call of Cthulhu 7th Edition (`CoC7`)

Chat Portrait supports the _Call of Cthulhu 7th Edition_ system through the generic stylesheet
`src/styles/chat-portrait-style-generic.css`, with the shared rules of `src/styles/chat-portrait-core.css`,
because the system has no dedicated stylesheet yet.

| Item                     | Value    |
| ------------------------ | -------- |
| Foundry Virtual Tabletop | 14.371   |
| Game system              | CoC7 9.2 |
| Chat Portrait            | 14.0.0   |
| Verified                 | Yes      |

The screenshot on this page was captured in the test lab with the settings listed in
[Reproducing these results](#reproducing-these-results).

## Portrait and message styling

The portrait of the speaker replaces the avatar of the message header, and the border keeps the player
colour. The message keeps the markup that CoC7 renders, including the uppercase sender name and the
`[GAMEMASTER]` player label: the module adds the portrait and the colours and leaves the rest of the card
untouched.

![Chat message with the portrait](images/chat-message.png)

## Reproducing these results

The message comes from a world with a single actor of type `character` and a plain text message:

```js
const actor = await Actor.create({ name: "Lab Hero", type: "character", img: "icons/svg/mystery-man.svg" });
await ChatMessage.create({
    content: "<p>Call of Cthulhu integration check</p>",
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
