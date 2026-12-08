# Chat Portrait wiki

Documentation of the Chat Portrait module for Foundry Virtual Tabletop 14, organised by game system.
The [project README](../README.md) describes the installation and the complete list of settings; this
folder collects the per-system behaviour, with screenshots of the rendered results.

## Contents

| Page                                                       | What it covers                                                                              |
| ---------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| [Game systems](systems/README.md)                          | How the module adapts to a system, the shared matching rules and the status of every system |
| [dnd5e](systems/dnd5e/README.md)                           | D&D 5e: attack cards, ability check, skill check, saving throw                              |
| [pf2e](systems/pf2e/README.md)                             | Pathfinder Second Edition: melee strike, skill check, saving throw, perception              |
| [a5e](systems/a5e/README.md)                               | Adventurer's Guide to A5E: the largest image replacer mapping                               |
| [swade](systems/swade/README.md)                           | Savage Worlds Adventure Edition                                                             |
| [deltagreen](systems/deltagreen/README.md)                 | Delta Green                                                                                 |
| [fallout](systems/fallout/README.md)                       | Fallout                                                                                     |
| [cyberpunk-red-core](systems/cyberpunk-red-core/README.md) | Cyberpunk RED                                                                               |
| [generic](systems/generic/README.md)                       | The fallback used by every system without a dedicated configuration                         |
| [API reference](api/api.md)                                | The public macro API, the readiness helpers and the integration hooks                       |
| [Images](images/)                                          | The images referenced by the README and by the legacy wiki pages                            |

## Verification baseline

The screenshots of the system pages were captured in the local test lab with:

| Component                | Version |
| ------------------------ | ------- |
| Foundry Virtual Tabletop | 14.371  |
| dnd5e                    | 6.1.2   |
| pf2e                     | 8.7.2   |
| Chat Portrait            | 14.0.0  |

A page without screenshots states the version of the system it was written for and marks the result as not
verified: the mapping and the stylesheet are read from the source, but no rendering confirms them.

## Reporting a wrong result

A screenshot that no longer matches the page is a documentation bug. Open an issue with the versions of
Foundry, of the game system and of the module, the card that differs and the settings in use.
