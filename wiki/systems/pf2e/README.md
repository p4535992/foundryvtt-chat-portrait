# Pathfinder Second Edition (`pf2e`)

Chat Portrait supports the Pathfinder Second Edition system through
`src/scripts/portrait/systems/pf2e.js` and `src/styles/chat-portrait-style-pf2e.css`.

| Item                     | Value      |
| ------------------------ | ---------- |
| Foundry Virtual Tabletop | 14.371     |
| Game system              | pf2e 8.7.2 |
| Chat Portrait            | 14.0.0     |
| Iconizer entries         | 28         |
| Damage type entries      | 14         |
| Weapon property entries  | none       |

The screenshots on this page were captured in the test lab with the settings listed in
[Reproducing these results](#reproducing-these-results).

## Portrait and message styling

The portrait of the speaker replaces the avatar of the message header, and the border keeps the player
colour. The pf2e stylesheet also hides the portrait that the system draws in the chat sidebar and in the
chat notifications, so the same image is not repeated twice.

![Melee strike card with the portrait](images/melee-strike.png)

The strike card keeps the traits of the action (`Attack`, `Cold`, `Magical`, `Reach 10 feet`, `Unarmed`),
the modifier, the notes and the _Damage_ and _Critical_ buttons.

## Image replacer on checks

With `useImageReplacer` enabled, the module prepends the icon of the matching entry to the label of the
message. The three cards below use the same actor and the same settings.

| Card         | Label rendered by pf2e | Icon resolved    |
| ------------ | ---------------------- | ---------------- |
| Skill check  | `Athletics Check`      | `athletics.svg`  |
| Saving throw | `Reflex Saving Throw`  | `dexterity.svg`  |
| Perception   | `Perception Check`     | `perception.svg` |

![Athletics check with the athletics icon](images/athletics-check.png)

![Reflex saving throw with the dexterity icon](images/reflex-save.png)

![Perception check with the perception icon](images/perception-check.png)

The chat log with the checks and the strike card together:

![Chat log with the decorated messages](images/chat-log.png)

The saving throws follow the ability that pf2e associates with them: `PF2E.SavesFortitude` uses
`constitution.svg`, `PF2E.SavesReflex` uses `dexterity.svg` and `PF2E.SavesWill` uses `wisdom.svg`.

## Damage type icons are not visible on pf2e 8.x

The mapping declares 14 damage types, but the icon row does not appear on the strike cards. pf2e prints the
damage traits as tags in the header of the message (`Cold`, for example), while the module searches the
localized damage type in the text of the message content, which contains only the roll:

```text
1d20 + 23 1d20 4 4 27 Damage Critical
```

The word `Cold` never reaches the matcher, so the row stays empty. The same text based rule explains why the
strike card has no icon on its label: the label is `Melee Strike: Jaws`, which matches no entry of the
mapping.

## Reproducing these results

The cards come from a world with a single actor imported from the system compendiums (an adult white dragon
with its melee strikes), with these settings:

| Setting                      | Value        |
| ---------------------------- | ------------ |
| `hideSystemPortrait`         | on (default) |
| `useImageReplacer`           | on           |
| `useImageReplacerDamageType` | on           |
| `portraitSize`               | 36           |
| `portraitSizeItem`           | 36           |

The checks are rolled with `actor.skills.athletics.roll({ skipDialog: true })`,
`actor.saves.reflex.roll({ skipDialog: true })` and `actor.perception.roll({ skipDialog: true })`; the strike
is rolled from the action list of the actor (`actor.system.actions`).

## Related pages

- [Game systems](../README.md): the shared matching rules and the status of every system.
- [API reference](../../api/api.md): the public macro API.
