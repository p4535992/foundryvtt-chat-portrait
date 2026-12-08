# D&D 5e (`dnd5e`)

Chat Portrait supports the D&D 5e system through `src/scripts/portrait/systems/dnd5e.js` and
`src/styles/chat-portrait-style-dnd5e.css`.

| Item                     | Value                   |
| ------------------------ | ----------------------- |
| Foundry Virtual Tabletop | 14.371                  |
| Game system              | dnd5e 6.1.2             |
| Chat Portrait            | 14.0.0                  |
| Iconizer entries         | 39                      |
| Damage type entries      | 13                      |
| Weapon property entries  | 17, all without an icon |

The screenshots on this page were captured in the test lab with the settings listed in
[Reproducing these results](#reproducing-these-results).

## Portrait and message styling

The module adds the portrait of the speaker to the message header, colours its border with the player
colour and hides the avatar drawn by the system, so a single image stays next to the sender name.

![Attack card with the portrait and the player colour](images/attack-card.png)

The attack card of dnd5e 6.x is rendered as an empty shell and filled after the render hook, so the module
waits for the content before decorating it (issue #64). The card keeps the item icon, the description, the
property pills and the _Attack_ and _Damage_ buttons.

## Image replacer on checks

With `useImageReplacer` enabled, the module prepends the icon of the matching entry to the label of the
message. The three cards below use the same actor and the same settings; only the rolled check changes.

| Card          | Label rendered by dnd5e      | Icon resolved   |
| ------------- | ---------------------------- | --------------- |
| Ability check | `Strength Ability Check`     | `strength.svg`  |
| Skill check   | `Strength (Athletics) Check` | `athletics.svg` |
| Saving throw  | `Dexterity Saving Throw`     | `dexterity.svg` |

![Strength ability check with the strength icon](images/ability-check.png)

![Athletics skill check with the athletics icon](images/skill-check.png)

![Dexterity saving throw with the dexterity icon](images/saving-throw.png)

The chat log with the three checks and the attack card together:

![Chat log with the decorated messages](images/chat-log.png)

The skill check proves the precedence rule of the matcher: the label contains both `Strength` and
`Athletics`, and the longer entry wins. The saving throw shows that the noise words are not required: the
label keeps `Saving Throw` and the entry `DND5E.AbilityDex` still matches the word `Dexterity`.

The mapping also declares entries for the rest cards, the death saves, the tools and the damage roll label
(`DND5E.DamageRoll`). They are resolved with the same mechanism, but only the labels that the module can
locate are decorated: on dnd5e 6.x the item cards expose neither a heading nor a flavor text, so the icon of
the item label does not appear on the attack and spell cards.

## Damage type icons are not visible on dnd5e 6.x

The mapping declares 13 damage types, but the icon row does not appear on the cards of dnd5e 6.x. The
reason is the matching rule: the module searches the localized damage type in the text of the message
content, and dnd5e 6.x no longer prints it. The measured text of a damage card is:

```text
Scimitar Attack • Damage Roll Weapon 4 APPLY -1 0 ¼ ½ 1 2 No Targets APPLY
```

The damage type is drawn as an icon by the system, so the word `Slashing` never reaches the matcher and the
row stays empty. The same happens to the 17 weapon properties: the mapping is present, but every entry has
an empty `icon`, so there is nothing to render.

This is a limitation of the text based matching, not a broken mapping. A future version can read the damage
type from the roll data of the message instead of the rendered text.

## Reproducing these results

The cards come from a world with a single actor imported from the system compendiums (a goblin with a
scimitar and the _Fire Bolt_ spell), with these settings:

| Setting                      | Value        |
| ---------------------------- | ------------ |
| `hideSystemPortrait`         | on (default) |
| `useImageReplacer`           | on           |
| `useImageReplacerDamageType` | on           |
| `portraitSize`               | 36           |
| `portraitSizeItem`           | 36           |

The lab scenario `scenarios/modules/chat-portrait/dnd5e/attack_card_portrait.py` of the test environment
reproduces the attack, spell and saving throw cards and asserts the portrait, the hidden system avatar and
the player colour. The ability check and the skill check are rolled with
`actor.rollAbilityCheck({ ability: "str" })` and `actor.rollSkill({ skill: "ath" })`.

## Related pages

- [Game systems](../README.md): the shared matching rules and the status of every system.
- [API reference](../../api/api.md): the public macro API.
