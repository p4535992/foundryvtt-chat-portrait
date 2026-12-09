# D&D 5e (`dnd5e`)

Chat Portrait supports the D&D 5e system through `src/styles/chat-portrait-style-dnd5e.css`, with the shared
rules of `src/styles/chat-portrait-core.css`.

| Item                     | Value       |
| ------------------------ | ----------- |
| Foundry Virtual Tabletop | 14.371      |
| Game system              | dnd5e 6.1.2 |
| Chat Portrait            | 14.1.0      |
| Verified                 | Yes         |

The screenshots on this page were captured in the test lab with the settings listed in
[Reproducing these results](#reproducing-these-results).

## Portrait and message styling

The module prepends the portrait of the speaker to the message header, colours its border with the player
colour and hides the avatar drawn by dnd5e, so a single image stays next to the sender name.

![Attack card with the portrait and the player colour](images/attack-card.png)

The attack card of dnd5e 6.x is rendered as an empty shell and filled after the render hook, so the module
waits for the content before decorating it (issue #64). The card keeps the item icon, the description, the
property pills and the _Attack_ and _Damage_ buttons: the module does not replace them.

## Checks and saving throws

The ability check, the skill check and the saving throw keep the label and the roll that dnd5e renders. The
module adds the portrait and the colours and leaves the rest of the card untouched.

![Strength ability check with the portrait](images/ability-check.png)

![Athletics skill check with the portrait](images/skill-check.png)

![Dexterity saving throw with the portrait](images/saving-throw.png)

The chat log with the four messages together:

![Chat log with the decorated messages](images/chat-log.png)

## Reproducing these results

The cards come from a world with a single character named `Lab Wiki`, with Strength 16, Dexterity 14 and
proficiency in simple and martial weapons, owning a _Longsword_ imported from the `dnd5e.items` compendium
and equipped. The settings are the defaults:

| Setting              | Value        |
| -------------------- | ------------ |
| `hideSystemPortrait` | on (default) |
| `portraitSize`       | 36           |
| `portraitSizeItem`   | 36           |

The four cards are rolled from a macro, with the roll configuration dialog disabled through the second
argument of the dnd5e 6.x methods:

```js
const actor = game.actors.getName("Lab Wiki");
const weapon = actor.items.getName("Longsword");
const event = new MouseEvent("click", { bubbles: true });
const dialog = { configure: false };

await weapon.use({ event }, dialog); // attack card
await actor.rollAbilityCheck({ ability: "str" }, dialog);
await actor.rollSkill({ skill: "ath" }, dialog);
await actor.rollSavingThrow({ ability: "dex" }, dialog);
```

The lab scenario `scenarios/modules/chat-portrait/dnd5e/attack_card_portrait.py` of the test environment
asserts the portrait, the hidden system avatar and the player colour on the attack, spell and saving throw
cards.

## Related pages

- [Game systems](../README.md): how the module adapts to a system and the status of every system.
- [API reference](../../api/api.md): the public macro API.
