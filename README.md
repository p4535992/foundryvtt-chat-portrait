# Chat Portrait

![Latest Release Download Count](https://img.shields.io/github/downloads/p4535992/foundryvtt-chat-portrait/latest/module.zip?color=2b82fc&label=DOWNLOADS&style=for-the-badge)

[![Forge Installs](https://img.shields.io/badge/dynamic/json?label=Forge%20Installs&query=package.installs&suffix=%25&url=https%3A%2F%2Fforge-vtt.com%2Fapi%2Fbazaar%2Fpackage%2Fchat-portrait&colorB=006400&style=for-the-badge)](https://forge-vtt.com/bazaar#package=chat-portrait)

![Foundry Core Compatible Version](https://img.shields.io/badge/dynamic/json.svg?url=https%3A%2F%2Fraw.githubusercontent.com%2Fp4535992%2Ffoundryvtt-chat-portrait%2Fmaster%2Fsrc%2Fmodule.json&label=Foundry%20Version&query=$.compatibility.verified&colorB=orange&style=for-the-badge)

![Latest Version](https://img.shields.io/badge/dynamic/json.svg?url=https%3A%2F%2Fraw.githubusercontent.com%2Fp4535992%2Ffoundryvtt-chat-portrait%2Fmaster%2Fsrc%2Fmodule.json&label=Latest%20Release&prefix=v&query=$.version&colorB=red&style=for-the-badge)

[![Foundry Hub Endorsements](https://img.shields.io/endpoint?logoColor=white&url=https%3A%2F%2Fwww.foundryvtt-hub.com%2Fwp-json%2Fhubapi%2Fv1%2Fpackage%2Fchat-portrait%2Fshield%2Fendorsements&style=for-the-badge)](https://www.foundryvtt-hub.com/package/chat-portrait/)

![GitHub all releases](https://img.shields.io/github/downloads/p4535992/foundryvtt-chat-portrait/total?style=for-the-badge)

[![Translation status](https://weblate.foundryvtt-hub.com/widgets/chat-portrait/-/287x66-black.png)](https://weblate.foundryvtt-hub.com/engage/chat-portrait/)

### If you want to buy me a coffee [![alt-text](https://img.shields.io/badge/-Patreon-%23ff424d?style=for-the-badge)](https://www.patreon.com/p4535992)

## Summary

Chat Portrait enhances Foundry VTT chat messages with recognizable portraits, customizable speaker names and visual styling, making it easier to distinguish characters, players and GMs during gameplay. It provides configurable portrait sources, message appearance, optional combat tracker enhancements and system-specific image replacements.

This module builds on the original [Chat Portrait by ShoyuVanilla](https://github.com/ShoyuVanilla/FoundryVTT-Chat-Portrait).

## Features

- **Chat portraits:** Display actor, token or player avatar images with fallback options.
- **Speaker identification:** Customize token and actor names, show player names and configure GM portraits.
- **Portrait appearance:** Adjust image size, border shape, width and color.
- **Chat styling:** Customize message backgrounds, borders, flavor text and additional image sizes.
- **Message filters:** Select which users and message types receive custom styling.
- **Roll visibility indicators:** Identify whispers, blind rolls and self rolls with textual tags.
- **Token navigation:** Double-click a portrait or token name to pan to its token on the current scene.
- **Combat tracker portraits:** Optionally apply portrait selection to combatants.
- **Image replacer:** Use system-specific icons for rolls, damage types and other supported mappings.
- **Speaking As:** Optional embedded speaker selection and out-of-character controls.
- **Multisystem customization:** Extend system-specific styles and image mappings, with custom CSS options.
- **Developer integrations:** Access the public macro API, native socket queries and documented integration hooks.

For detailed options and system-specific limitations, see [Features/Settings](https://github.com/p4535992/foundryvtt-chat-portrait/blob/master/README.md#featuressettings).

## How to use it and Documentation

For the complete and most up-to-date guide, see the [official README on GitHub](https://github.com/p4535992/foundryvtt-chat-portrait/blob/master/README.md).

The [wiki](wiki/README.md) documents the behaviour of each supported game system, with screenshots of the
rendered chat messages:

| System | Documentation |
| --- | --- |
| dnd5e | [wiki/systems/dnd5e](wiki/systems/dnd5e/README.md) |
| pf2e | [wiki/systems/pf2e](wiki/systems/pf2e/README.md) |
| a5e | [wiki/systems/a5e](wiki/systems/a5e/README.md) |
| swade | [wiki/systems/swade](wiki/systems/swade/README.md) |
| deltagreen | [wiki/systems/deltagreen](wiki/systems/deltagreen/README.md) |
| fallout | [wiki/systems/fallout](wiki/systems/fallout/README.md) |
| cyberpunk-red-core | [wiki/systems/cyberpunk-red-core](wiki/systems/cyberpunk-red-core/README.md) |
| generic | [wiki/systems/generic](wiki/systems/generic/README.md) |

The [game systems overview](wiki/systems/README.md) explains how the module resolves the configuration of the
active system, how the image replacer matches a label and which systems are verified with screenshots.

## API

All information about the API can be found here: [API](https://github.com/p4535992/foundryvtt-chat-portrait/blob/master/wiki/api/api.md).

## Issues

Report bugs and feature requests in the [Chat Portrait issue tracker](https://github.com/p4535992/foundryvtt-chat-portrait/issues). You can also use the [Bug Reporter Module](https://foundryvtt.com/packages/bug-reporter/). The module settings page has a **Report an issue** entry that opens the same tracker.

![Settings](https://github.com/p4535992/foundryvtt-chat-portrait/raw/bb6a2131b180435ebd4a422261113e5664090936/wiki/images/image01.png)

![Preview](https://github.com/p4535992/foundryvtt-chat-portrait/raw/bb6a2131b180435ebd4a422261113e5664090936/wiki/images/image02.png)


## Installation

It's always easiest to install modules from the in game add-on browser.

To install this module manually:
1.  Inside the Foundry "Configuration and Setup" screen, click "Add-on Modules"
2.  Click "Install Module"
3.  In the "Manifest URL" field, paste the following url:
`https://github.com/p4535992/foundryvtt-chat-portrait/releases/latest/download/module.json`
4.  Click 'Install' and wait for installation to complete
5.  Don't forget to enable the module in game using the "Manage Module" button

## Dependencies

No module is required: Chat Portrait runs on Foundry VTT 14 alone.

- **libWrapper** is optional. When it is installed the module registers through it; otherwise the bundled shim in `src/scripts/lib/libwrapper-shim.js` is used and the GM is warned once.
- **socketlib** is not required. Remote actions use the native Foundry 14 query transport (`ModuleSocket`); `SocketlibProxy` only adapts socketlib-style positional calls onto that same service.

## How help to make the Integration multisystem for my system ?

Since version 0.7.0, the module has been rewritten to allow for each system to have a css file to define the style and a description file of the mapping for the "ImageReplacer" feature.

Now the community can "come" to me a little, testing the css on their browser and help me understand which combination is the best, i file css si trovano nella directory degli [styles](https://github.com/p4535992/foundryvtt-chat-portrait/blob/master/src/styles), here a example for the [dnd5e system](https://github.com/p4535992/foundryvtt-chat-portrait/blob/master/src/styles/chat-portrait-style-dnd5e.css)

So the steps to follow to create or update a system are:

1) Creation or update of the style file in the [styles](https://github.com/p4535992/foundryvtt-chat-portrait/blob/master/src/styles) directory the file must respect the `chat-portrait-style-XXX.css` nomenclature where XXX is the system id e.g. "dnd5e". The rules shared by every system live in [chat-portrait-core.css](https://github.com/p4535992/foundryvtt-chat-portrait/blob/master/src/styles/chat-portrait-core.css) and match the `-XXX` class suffix, so a system sheet only overrides what is really system-specific.
2) Creation or update of the JavaScript file for the mapping of the "ImageReplacer" feature if you do not want to use this feature create the file as empty and I'll take care of integrating the version with the empty arrays. **In the minimal case** you just need to copy the contents of the file [generic.js](https://github.com/p4535992/foundryvtt-chat-portrait/blob/master/src/scripts/portrait/systems/generic.js) and insert the id of your system in the property "SYSTEM_ID" remember that you have to rename the file with the system id. Every entry holds the i18n key the system itself uses for the label (e.g. `DND5E.DAMAGE.Type.acid`) and an icon resolved through the `asset()` helper, which points at a file in `src/assets` (e.g. `acid.svg`).
3) Insert the system if absent in the configuration file [systems.js](https://github.com/p4535992/foundryvtt-chat-portrait/blob/master/src/scripts/portrait/systems.js)
4) Open a pr on contact me in some way, by open a issue ecc.

NOTE: You can use other modules like [Custom CSS](https://github.com/cswendrowski/FoundryVTT-Custom-CSS) for manage the css classes, the module help you by defining two css classes you can customize for the purpose of this module `chat-portrait-text-size-name` for the text chat message (_the 'Setup additional custom styling on the text chat message' setting_) and `chat-portrait-image-size-name` for the image prepend the text chat message (_the 'Setup additional custom styling on the image prepend the text chat message' setting_)

The module will continue to allow the use of custom CSS if desired.

## Known Issue\Limitation

- Integration multisystem it's very hard to find the time for this, for now i'm supporting only the system i use or ask by issue request, but anyone can point out what system has problem. i have prepared  a base code for support multysistem, i will not actively developing on the short term.

- Better integration with midi-qol and CUB for their mechanism of Unknown creature, but there is no conflict because it's just css and html modification on the chat message so you can use without any issue beyween this modules

## Hooks

`ChatPortraitEnabled` is called before the interaction with the chat is executed. When any of executed hooks return `false` the interaction is aborted with the default one of foundry.


`ChatPortraitReplaceData` is called like a replacement to the standard chat portrait recovery image, so any system or GM can use a customized version for a specific module.

### Chat Portrait Custom Data

```js

const chatPortraitCustomData = {
    // url or file string reference to the image portrait path
    customIconPortraitImage,
    // [DEPRECATED use instead the 'customImageReplacerData'] Customize your own imageReplacer (Record<string,string>)
    customImageReplacer,
    // Customize your own imageReplacer ( array of {  name: string; icon: string;})
    customImageReplacerData: imageReplacerData,
}

/// WARNING: internal data - do not use if possible
// data schema is defined in: src/scripts/portrait/chat-portrait-models.js
```

### Example

Use your own code to enable/disable the module chat-portrait...

```js

Hooks.call('ChatPortraitEnabled', chatMessage, html, speakerInfo);
// DO SOME CHECK 'BEFORE' APPLY THE CHAT PORTRAIT STYLING

```

How you can use this on your code....

```js

Hooks.on('ChatPortraitEnabled', chatMessage, html, speakerInfo) => {

    // DO SOMETHING AND RETURN OR TRUE OR FALSE FOR ENABLE THE MODULE CHAT PORTRAIT
})

```

Use your own code for give me a customized image reference to put on the portrait , if you want you can give me a specific image reference for the 'Image Replacer" feature.

```js

const chatPortraitCustomData = {
  customIconPortraitImage: "http://myimageurl/test.png", // url or file string reference to the image portrait path
  customImageReplacer: imageReplacer, // [DEPRECATED use instead the 'customImageReplacerData'] Customize your own imageReplacer (Record<string,string>)
  customImageReplacerData: imageReplacerData, // Customize your own imageReplacer ( array of {  name: string; icon: string;})
};

Hooks.call('ChatPortraitReplaceData', chatPortraitCustomData, chatMessage);

// and then i'll do something with `chatPortraitCustomData`

const blabla = chatPortraitCustomData;

```

How you can use this on your code....

```js

Hooks.on('ChatPortraitReplaceData', (chatPortraitCustomData, chatMessage) => {

    // Set your own image

    chatPortraitCustomData.customIconPortraitImage = ......

    // DO SOMETHING AND RETURN A NEW chatPortraitCustomData

    return chatPortraitCustomData; // this is blabla
})

```

### Full Example

```js
Hooks.on('ChatPortraitReplaceData', (chatPortraitCustomData, chatMessage) => {
	const speaker = ChatMessage.getSpeakerActor(chatMessage.data.speaker);
	if('KW_WarfareUnitSheet' === speaker?.sheet?.constructor.name) {
		chatPortraitCustomData.iconMainCustomReplacer = {
			"KW_WARFARE.Power": "systems/dnd5e/icons/skills/yellow_08.jpg",
			"KW_WARFARE.Attack": "systems/dnd5e/icons/skills/red_31.jpg",
			"KW_WARFARE.Morale": "systems/dnd5e/icons/skills/yellow_17.jpg",
			"KW_WARFARE.Command": "systems/dnd5e/icons/skills/ice_16.jpg"
		};
	}
	return chatPortraitCustomData;
});
```

![hooks feature](https://github.com/p4535992/foundryvtt-chat-portrait/raw/bb6a2131b180435ebd4a422261113e5664090936/wiki/images/hooks_feature.png)

## Systems

For now the following system are the only one i tested

  -  Dnd5e system
  -  PF2

any other system need some fed back from the community

## Features/Settings

- **Use Token Image**: Use the actor's Token image instead of the actor's standard image. Note: In the event the token associated with a chat message no longer exists, it will use the actor's prototype token's name. In the event the actor no longer exists, it will try to get the avatar image of the player/GM, and the original chat message's alias (usually the actor's name) to the GM.

- **Do not use Token Image with  the following type of actors** : (e.g. character, npc, ecc. separate by character ','). Remember the actor type is case sensitive. Make sense only with the setting 'Use Token Image' set to true",

- **Use Token Name**: Use the actor's Token name instead of the actor's standard name.

- **Hide the portrait drawn by the game system**: Some systems (e.g. D&D 5e and Pathfinder 2e) draw their own avatar in the message header. When this setting is enabled (default) the module hides that avatar, so the Chat Portrait image is the only portrait next to the sender name. Disable it to keep both images.

- **Use Avatar Player Image: Use the player's Avatar image instead of the token/actor standard image**. if true ignore the first option if a avatar image is not found is going back to the standard actor/token image of the 'mistery man', this option is ignored if you are the GM or else because everything you click will have the avatar image of the GM expect for the OOC chat message. NOTE: Every OOC message by default activate this mode because make sense no token must be associated with a OOC message even for player.

![avatar](https://github.com/p4535992/foundryvtt-chat-portrait/raw/bb6a2131b180435ebd4a422261113e5664090936/wiki/images/use_image_avatar_feature.png)

- **Apply chat portrait on combat tracker**: Apply the recovery of the image on the combat tracker.

  - If you are a GM and the combatant is not owned from any player the 'Use token image' feature is enabled anyway.
  - If you are a GM the 'Use Avatar Image feature' is ignored and the 'Use token image' feature is enabled anyway for all the tokens not owned from any player.
  - If you are NOT a GM and is enable the 'Use avatar image' feature and the player owned more than a token in combat the image is the same (the avatar image of the player)

- **Shows the name of the player next to the name of the actor for any IC messages**

- **Portrait Size (px)**: Configure portrait image size on the chat messages. Default is 36 px

- **Portrait Border Shape**: Configure border shape of the portraits displayed on the chat messages. Setting this as None disables other border options
    - Square
    - Circle
    - None

- **Use Player Color for Portrait Border**
  - Portrait Border Color
  - Portrait Border Width (px)

- **Configure portrait border width**. Default is 2 px

- **Change Color of Message Border**: Use the actor's player's color for the border of the entire chat message

- **Change Color of Message Background**: Use the actor's player's color for the background of the entire chat message


![background](https://github.com/p4535992/foundryvtt-chat-portrait/raw/bb6a2131b180435ebd4a422261113e5664090936/wiki/images/background_color_feature.png)

- **Force Name Search**: If there is no Actor matching with chat message data, search for an actor of which name corresponds to the message speaker's alias. This option is needed for the compatibility with Theatre Insert module. This not work on the 'Combat Tracker feature'

- **Portrait Size for other images (px)**: Configure portrait image size for any other image on the chat message (other than the portrait one). Default is 36 px

![img1](https://github.com/p4535992/foundryvtt-chat-portrait/raw/bb6a2131b180435ebd4a422261113e5664090936/wiki/images/chat_image_px.png)![img2](https://github.com/p4535992/foundryvtt-chat-portrait/raw/bb6a2131b180435ebd4a422261113e5664090936/wiki/images/chat_image_px_2.png)

- **Double Click on the image portrait or the name of the token "pan to token" on the current scene**

- **Configure which chat message should receive custom styling, and which ones should be left as default. Changing this may require you to refresh your window**:
  - allCards : Affect every message.
  - selfAndGM : Affect own messages and GM messages.
  - self : Only affect own messages.
  - gm : Only affect GM messages.
  - player : Only affect player messages.
  - none : Don't affect any messages.

- **Adds a textual tag to chat messages to easily identify whether the message is a whisper, blind roll, or self roll**

![tag](https://github.com/p4535992/foundryvtt-chat-portrait/raw/bb6a2131b180435ebd4a422261113e5664090936/wiki/images/cp_tag_example.png)

- **Display chat message of type OTHER**: Configure custom styling for message of type OTHER

- **Display chat message of type OOC**: Configure custom styling for message of type OOC

- **Display chat message of type IC**: Configure custom styling for message of type IC

- **Display chat message of type EMOTE**: Configure custom styling for message of type EMOTE

- **Display chat message of type WHISPER**: Configure custom styling for message of type WHISPER

- **Display chat message of type ROLL**: Configure custom styling for message of type ROLL

- **Display chat message of whisper to other**: Configure custom styling for message of whisper to other

- **[CSS CUSTOM SETTING] Setup additional custom styling on the text chat message** : Setup additional custom styling on the text chat message with CSS language (note override any other prior property)

NOTE: You can use other modules like [Custom CSS](https://github.com/cswendrowski/FoundryVTT-Custom-CSS) for manage the css classes, the module help you by defining two css classes you can customize for the purpose of this module `chat-portrait-text-size-name` for the text chat message (_the 'Setup additional custom styling on the text chat message' setting_) and `chat-portrait-image-size-name` for the image prepend the text chat message (_the 'Setup additional custom styling on the image prepend the text chat message' setting_)

##### Example of css piece of code for the dnd5e system to load on your world

```
.chat-portrait-text-size-name-dnd5e .chat-portrait-system-dnd5e {
  display: flex;
  margin: auto;
}
```

- **[CSS CUSTOM SETTING] Setup additional custom styling on the image prepend the text chat message**: Setup additional custom styling on the image prepend the text chat message chat message with CSS language (note override any other prior property)

NOTE: You can use other modules like [Custom CSS](https://github.com/cswendrowski/FoundryVTT-Custom-CSS) for manage the css classes, the module help you by defining two css classes you can customize for the purpose of this module `chat-portrait-text-size-name` for the text chat message (_the 'Setup additional custom styling on the text chat message' setting_) and `chat-portrait-image-size-name` for the image prepend the text chat message (_the 'Setup additional custom styling on the image prepend the text chat message' setting_)

##### Example of css piece of code for the dnd5e system to load on your world

```
.chat-portrait-image-size-name-dnd5e .chat-portrait-system-dnd5e {
  display: flex;
  margin: auto;
}
```

![chat_portrait_feature](https://github.com/p4535992/foundryvtt-chat-portrait/raw/bb6a2131b180435ebd4a422261113e5664090936/wiki/images/chat_portrait_feature.png)

- **Image Replacer**: This feature for avoid the double portrait when you roll Ability / Skills / Saving Throw / Tools, for now the support is limited to the following systems :

  -  Dnd5e system
  -  PF2

The lookup compares whole words of the rendered label against the localized system names, ignores the trailing "check"/"ability"/"skill" noise words and keeps the most specific match, so "Strength Saving Throw" is not replaced by the plain "Strength" entry. If you want to add your own system it's very simple!!! you can just give to me a map of strings key=value of label and image, for a live example check out what i have done for d&d5e with the english language here a example for the dnd5e system [ImageReplacer for dnd5e](https://github.com/p4535992/foundryvtt-chat-portrait/blob/master/src/scripts/portrait/systems/dnd5e.js). It's ugly but it's simple to integrated.

![replacer](https://github.com/p4535992/foundryvtt-chat-portrait/raw/bb6a2131b180435ebd4a422261113e5664090936/wiki/images/image_replacer_feature.png)

- **Disable the chat portrait if the alias of the chat message is from a GM**: If enable every chat message done with a alias referenced to a GM will ot apply the chat portrait mechanism

- **Set up a specific image if the alias of the chat message is from a GM**: If enable will use the image selected here for every chat message done with a alias referenced to a GM. If 'Disable the chat portrait if the alias of the chat message is from a GM' is enable this setting will be ignored

- **Enable 'Speaking As' embedded**: Embedded integration of the module [Speaking As](https://github.com/MrVauxs/speaking-as)
, Displays the character you are speaking as. You can right click the text to bring up a character selection screen to talk as. You can also lock yourself to speak out of character. Majority of the functionality is attributed to [Illandril's Chat Enhancements](https://github.com/illandril/FoundryVTT-chat-enhancements) and [Cautious Gamemaster's Pack](https://github.com/cs96and/FoundryVTT-CGMP), but with large changes to formatting.

[ON DEVELOPING SO ANY SUGGESTION IS WELCOME]

- **Image Replacer Damage Types**: Add some image for better identify the type of damage of the weapon, for now the support is limited to the following systems :

  -  Dnd5e system
  -  PF2

The icons are appended in the order the damage types appear in the card, at most eight per message, and the dnd5e weapon properties stay without an icon until the module ships them. If you want to add your own system it's very simple!!! you can just give to me a map of strings key=value of label and image, for a live example check out what i have done for d&d5e with the english language here a example for the dnd5e system [ImageReplacer for dnd5e](https://github.com/p4535992/foundryvtt-chat-portrait/blob/master/src/scripts/portrait/systems/dnd5e.js). It's ugly but it's simple to integrated.

![replacer_damage_types](https://github.com/p4535992/foundryvtt-chat-portrait/raw/bb6a2131b180435ebd4a422261113e5664090936/wiki/images/damage_types_feature.png)

## Development

Chat Portrait targets Foundry VTT 14. The source version is 14.0.0. This migration is unreleased. It uses [Foundry VTT Module Template at fccac9c](https://github.com/p4535992/foundryvtt-module-template/tree/fccac9c79d5cc3ba3a327fb2afb4a1d79937a8ba).

Use Node 24 (see `.nvmrc`) and run `npm ci`. Run `npm run check` for lint, formatting, generated declarations, documentation, tests, production build and distribution verification. The installable output is `dist/chat-portrait/`. For a local world, copy `foundryconfig.example.json` to `foundryconfig.json`, configure your Foundry Data path, run `npm run dev`, then `npm run link`. Use `npm run watch` while editing.

Chat Portrait's settings and image-replacer methods retain their original names. The client diagnostic setting uses the key `clientDebug`, and the module settings page offers a **Report an issue** entry that opens the issue tracker declared by `module.json`. Macros can access the module through `game.modules.get("chat-portrait").api`, await `api.whenReady` and use the native query service through `api.socket`.

The Check workflow runs on a branch push or manual dispatch. The release workflow validates and packages a numeric version tag as a draft. Manual dispatch selects a version and a stable or prerelease channel. Add a dated section for that version to [CHANGELOG.md](CHANGELOG.md) before preparing a release. The published assets are `module.json` and `module.zip`.

See the [build commands](build/README.md) for staging, packaging, compendiums and module linking.

## Changelog

See [CHANGELOG.md](CHANGELOG.md).

## License

- [foundryvtt-typescript-types](https://github.com/ShoyuVanilla/foundryvtt-typescript-types) with [???]()
- [Chat Portrait](https://github.com/ShoyuVanilla/FoundryVTT-Chat-Portrait)  with [MIT](https://github.com/ShoyuVanilla/FoundryVTT-Chat-Portrait/blob/master/LICENSE)
- [Token Chat Link](https://github.com/espositos/fvtt-tokenchatlink)  with [CC0 1.0](https://github.com/espositos/fvtt-tokenchatlink/blob/master/LICENSE)
- [Deepflame's Chat Cards](https://gitlab.com/TimToxopeus/df-chat-cards)  with [MIT](https://gitlab.com/TimToxopeus/df-chat-cards/-/blob/master/LICENSE)
- [Illandril's Chat Enhancements](https://github.com/illandril/FoundryVTT-chat-enhancements/)
- [Speaking as](https://github.com/MrVauxs/speaking-as)  with [MIT](https://github.com/illandril/FoundryVTT-chat-enhancements/blob/main/LICENSE)
- [Speak As……](https://github.com/hktrpg/foundryVTT-speak-as)  with [GNU General Public License v3.0](https://github.com/hktrpg/foundryVTT-speak-as/blob/main/LICENSE)

- [libWrapper](https://github.com/ruipin/fvtt-lib-wrapper) shim bundled in `src/scripts/lib/libwrapper-shim.js` with [MIT](https://github.com/ruipin/fvtt-lib-wrapper/blob/master/shim/LICENSE), the optional module itself with [LGPL-3.0](https://github.com/ruipin/fvtt-lib-wrapper/blob/master/LICENSE)

This package is under an [MIT license](LICENSE) and the [Foundry Virtual Tabletop Limited License Agreement for module development](https://foundryvtt.com/article/license/).

## Acknowledgements

Bootstrapped with League of Extraordinary FoundryVTT Developers  [foundry-vtt-types](https://github.com/League-of-Foundry-Developers/foundry-vtt-types).

Mad props to the 'League of Extraordinary FoundryVTT Developers' community which helped me figure out a lot.

## Credit

Thanks to anyone who helps me with this code! I appreciate the user community's feedback on this project!

- [foundryvtt-typescript-types](https://github.com/ShoyuVanilla/foundryvtt-typescript-types) ty to [ShoyuVanilla](https://github.com/ShoyuVanilla)
- [Chat Portrait](https://github.com/ShoyuVanilla/FoundryVTT-Chat-Portrait) ty to [ShoyuVanilla](https://github.com/ShoyuVanilla)
- [Token Chat Link](https://github.com/espositos/fvtt-tokenchatlink)
- [Deepflame's Chat Cards](https://gitlab.com/TimToxopeus/df-chat-cards)
- [Illandril's Chat Enhancements](https://github.com/illandril/FoundryVTT-chat-enhancements/)
- [Speaking as](https://github.com/MrVauxs/speaking-as)
- [Speak As……](https://github.com/hktrpg/foundryVTT-speak-as)
- [Karakara's Chat Enhancements](https://codeberg.org/karakara/foundry-modules/src/branch/main/modules/chat-enhancements)

Spanish translation credit: @Viriato139ac#0342.
