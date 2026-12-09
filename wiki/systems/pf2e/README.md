# Pathfinder Second Edition (`pf2e`)

Chat Portrait supports the Pathfinder Second Edition system through
`src/styles/chat-portrait-style-pf2e.css`, with the shared rules of `src/styles/chat-portrait-core.css`.

| Item                     | Value      |
| ------------------------ | ---------- |
| Foundry Virtual Tabletop | 14.371     |
| Game system              | pf2e 8.7.2 |
| Chat Portrait            | 14.1.0     |
| Verified                 | Yes        |

The screenshots on this page were captured in the test lab with the settings listed in
[Reproducing these results](#reproducing-these-results).

## Portrait and message styling

The portrait of the speaker replaces the avatar of the message header, and the border keeps the player
colour. The pf2e stylesheet also hides the portrait that the system draws in the chat sidebar and in the
chat notifications, so the same image is not repeated twice.

![Melee strike card with the portrait](images/melee-strike.png)

The strike card keeps the traits of the action (`Attack`, `Versatile P`), the modifiers, the result of the
d20 and the _Damage_ and _Critical_ buttons: the module does not replace them.

## Checks and saving throws

The skill check, the saving throw and the perception check keep the label and the roll that pf2e renders.
The module adds the portrait and the colours and leaves the rest of the card untouched.

![Athletics check with the portrait](images/athletics-check.png)

![Reflex saving throw with the portrait](images/reflex-save.png)

![Perception check with the portrait](images/perception-check.png)

The chat log with the checks and the strike card together:

![Chat log with the decorated messages](images/chat-log.png)

## Reproducing these results

The cards come from a world with a single character named `Lab Wiki`, owning a _Longsword_ imported from
the `pf2e.equipment-srd` compendium. The settings are the defaults:

| Setting              | Value        |
| -------------------- | ------------ |
| `hideSystemPortrait` | on (default) |
| `portraitSize`       | 36           |
| `portraitSizeItem`   | 36           |

The strike is rolled from the action list of the actor; the three checks are rolled from the statistic of
the actor. pf2e 8.7.2 opens its check dialog for every roll, so the cards come from the dialog confirmed
with the _Roll_ button:

```js
const actor = game.actors.getName("Lab Wiki");
const event = new MouseEvent("click", { bubbles: true });
const strike = actor.system.actions.find((action) => action.item?.name === "Longsword");

await strike.variants[0].roll({ event }); // strike, then Roll in the dialog
await actor.skills.athletics.roll({ event });
await actor.saves.reflex.roll({ event });
await actor.perception.roll({ event });
```

## Related pages

- [Game systems](../README.md): how the module adapts to a system and the status of every system.
- [API reference](../../api/api.md): the public macro API.
