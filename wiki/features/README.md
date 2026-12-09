# Feature rendering audit

Screenshot of every visible feature of the module, captured on each game system that the local test lab
can run. The pages under [`../systems/`](../systems/README.md) describe how a system draws its own cards;
this page checks the module features on those same cards, so a wrong result is visible without reading the
source.

## Verification baseline

| Component                | Version |
| ------------------------ | ------- |
| Foundry Virtual Tabletop | 14.371  |
| dnd5e                    | 6.1.2   |
| pf2e                     | 8.7.2   |
| forbidden-lands          | 14.0.4  |
| Chat Portrait            | 14.0.0  |

Every image is a screenshot of the rendered chat message, taken in a GM session with the sidebar expanded
at its default width and the module settings at their defaults, unless the row names a different value.
The card width therefore belongs to the system: a narrow card is a narrow card, not a cropped image.

## Message header

| Feature                                                 | dnd5e                              | pf2e                              | Forbidden Lands                              |
| ------------------------------------------------------- | ---------------------------------- | --------------------------------- | -------------------------------------------- |
| Native card: portrait, sender and timestamp             | ![](dnd5e/01-spell-card.png)       | ![](pf2e/01-item-card.png)        | ![](forbidden-lands/01-roll-card.png)        |
| Roll card                                               | ![](dnd5e/02-skill-check.png)      | ![](pf2e/02-athletics-check.png)  | ![](forbidden-lands/01-roll-card.png)        |
| Saving throw                                            | -                                  | ![](pf2e/03-reflex-save.png)      | -                                            |
| Blind tag (`displayMessageTag`)                         | ![](dnd5e/03-tag-blind.png)        | ![](pf2e/04-tag-blind.png)        | ![](forbidden-lands/02-tag-blind.png)        |
| Self tag (`displayMessageTag`)                          | ![](dnd5e/04-tag-self.png)         | ![](pf2e/05-tag-self.png)         | ![](forbidden-lands/03-tag-self.png)         |
| Whisper tag and recipients (`displayMessageTag`)        | ![](dnd5e/05-tag-whisper.png)      | ![](pf2e/06-tag-whisper.png)      | ![](forbidden-lands/04-tag-whisper.png)      |
| Author colour as background and border, circle portrait | ![](dnd5e/06-colors.png)           | ![](pf2e/07-colors.png)           | ![](forbidden-lands/05-colors.png)           |
| Portrait size 60, other images 100, name size 20        | ![](dnd5e/07-sizes.png)            | ![](pf2e/08-sizes.png)            | ![](forbidden-lands/06-sizes.png)            |
| System portrait visible (`hideSystemPortrait` off)      | ![](dnd5e/08-system-portrait.png)  | ![](pf2e/09-system-portrait.png)  | -                                            |
| Portrait and name from the token                        | ![](dnd5e/09-token-image-name.png) | ![](pf2e/10-token-image-name.png) | ![](forbidden-lands/07-token-image-name.png) |

The author name of the message is drawn as a small `[Player]` line above the message content in every
image that enables `displayPlayerName`, which is the case of the three tag rows and of the pf2e cards.

The pf2e header is a grid of named areas with a fixed 44 px column for the portrait the system draws. The
module keeps the sender name at the start of the column next to its own portrait and lets that column
follow the configured portrait size, so the name stays next to the image and a wider portrait never
covers it. The rows of the portrait area follow the configured size as well, so the image and its border
stay inside the message instead of hanging over the card edge. The check name and its tags that pf2e
draws in the last row of the header start at the card edge, like the roll below them.

The item image of the sizes row is larger than the 24 px icon the dnd5e compact card expects, so the
header grows with it: the name and the subtitle stay centered on the image instead of sitting on its top
and bottom edge.

## Chat controls and combat tracker

| Feature                                                  | dnd5e                            | pf2e                            | Forbidden Lands                            |
| -------------------------------------------------------- | -------------------------------- | ------------------------------- | ------------------------------------------ |
| Speak As selector (`enableSpeakAs`) above the chat input | ![](dnd5e/10-speak-as.png)       | ![](pf2e/11-speak-as.png)       | ![](forbidden-lands/08-speak-as.png)       |
| Combat tracker portrait (`applyOnCombatTracker`)         | ![](dnd5e/11-combat-tracker.png) | ![](pf2e/12-combat-tracker.png) | ![](forbidden-lands/09-combat-tracker.png) |

The combat tracker of a combatant that no player owns shows the token art even with **Use Token Image**
off, because the module treats an unowned combatant as a token of the GM.

The Speak As selector is drawn by the bundled MSDropdown widget, so the row is themed as a Foundry
`select` of the chat control row: same background, 32 px height, 22 px portrait and a light caret. The
open list uses the theme surface instead of the white panel of the vendor stylesheet.

## What the audit found

The first pass of this audit was taken on the same three systems and reported ten defects, all fixed in
the same release:

| Defect                                                                  | Where it was visible                                     |
| ----------------------------------------------------------------------- | -------------------------------------------------------- |
| The author name was drawn as a 24 px bold heading above the message     | Every image with `displayPlayerName` enabled             |
| The Speak As selector was missing until the chat log was rendered again | `enableSpeakAs` on a freshly loaded world                |
| The Speak As row was 160 px tall and pushed the chat input up           | `enableSpeakAs`, copying the height of the button column |
| The Speak As selector drew a 54 px white box with black bold text       | `enableSpeakAs`, the light MSDropdown stylesheet         |
| The tag squeezed the timestamp into a second line                       | The narrow generic header of Forbidden Lands             |
| The sender name was centered in the header, far from the portrait       | pf2e, whose header is a grid of named areas              |
| A portrait wider than 44 px overlapped the sender name                  | pf2e, **Portrait size** above 44                         |
| The check name and its tags were centered, away from the card edge      | pf2e, roll cards that name a check or a saving throw     |
| The portrait and its border hung over the top edge of the message       | pf2e, every card, visible from **Portrait size** 60      |
| The name and the subtitle sat at the two ends of the item image         | dnd5e, **Portrait Size for other images** above 36       |

The images of this page show the fixed rendering.

## Limits of this audit

- Only the three systems installed in the lab are covered. **a5e**, **swade**, **deltagreen**, **fallout**
  and **cyberpunk-red-core** ship a stylesheet that is copied from the generic one, so their rendering is
  the Forbidden Lands one until a page of [`../systems/`](../systems/README.md) states otherwise.
- **Hide the portrait drawn by the game system** has no visible effect on dnd5e 6.1.2 and pf2e 8.7.2,
  because neither system draws an avatar in the message header: the row is kept as evidence, not as a
  difference between the two images.
- **Portrait size for other images** only applies to a card that draws an item image, which the
  Forbidden Lands roll card does not, so the Forbidden Lands row shows the portrait and name sizes only.
- The chat link, the speaking-as warning and the socket features are interactions, not static rendering,
  so they are not part of this page.
