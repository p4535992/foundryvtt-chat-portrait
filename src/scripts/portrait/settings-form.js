import CONSTANTS from "./constants.js";
/**
 * Provides functionality for interaction with module settings
 */
export class SettingsForm {
  //#region getters and setters
  // static getBorderShapeList() {
  //     return game.settings.get(MODULE_ID, 'borderShapeList');
  // }
  /** Read the `disableChatPortrait` module setting. @returns {*} The current value. */
  static getDisableChatPortrait() {
    return game.settings.get(CONSTANTS.MODULE_ID, "disableChatPortrait");
  }
  /** Write the `disableChatPortrait` module setting. @param {*} value The new value. @returns {void} */
  static setDisableChatPortrait(value) {
    game.settings.set(CONSTANTS.MODULE_ID, "disableChatPortrait", value);
  }
  /** Read the `hideSystemPortrait` module setting. @returns {*} The current value. */
  static getHideSystemPortrait() {
    return game.settings.get(CONSTANTS.MODULE_ID, "hideSystemPortrait");
  }
  /** Write the `hideSystemPortrait` module setting. @param {*} value The new value. @returns {void} */
  static setHideSystemPortrait(value) {
    game.settings.set(CONSTANTS.MODULE_ID, "hideSystemPortrait", value);
  }
  /** Read the `useTokenImage` module setting. @returns {*} The current value. */
  static getUseTokenImage() {
    return game.settings.get(CONSTANTS.MODULE_ID, "useTokenImage");
  }
  /** Write the `useTokenImage` module setting. @param {*} value The new value. @returns {void} */
  static setUseTokenImage(value) {
    game.settings.set(CONSTANTS.MODULE_ID, "useTokenImage", value);
  }
  /** Read the `doNotUseTokenImageWithSpecificType` module setting. @returns {*} The current value. */
  static getDoNotUseTokenImageWithSpecificType() {
    return game.settings.get(CONSTANTS.MODULE_ID, "doNotUseTokenImageWithSpecificType");
  }
  /** Write the `doNotUseTokenImageWithSpecificType` module setting. @param {*} value The new value. @returns {void} */
  static setDoNotUseTokenImageWithSpecificType(value) {
    game.settings.set(CONSTANTS.MODULE_ID, "doNotUseTokenImageWithSpecificType", value);
  }
  /** Read the `useTokenName` module setting. @returns {*} The current value. */
  static getUseTokenName() {
    return game.settings.get(CONSTANTS.MODULE_ID, "useTokenName");
  }
  /** Write the `useTokenName` module setting. @param {*} value The new value. @returns {void} */
  static setUseTokenName(value) {
    game.settings.set(CONSTANTS.MODULE_ID, "useTokenName", value);
  }
  /** Read the `portraitSize` module setting. @returns {*} The current value. */
  static getPortraitSize() {
    return game.settings.get(CONSTANTS.MODULE_ID, "portraitSize");
  }
  /** Write the `portraitSize` module setting. @param {*} value The new value. @returns {void} */
  static setPortraitSize(value) {
    game.settings.set(CONSTANTS.MODULE_ID, "portraitSize", value);
  }
  /** Read the `portraitSizeItem` module setting. @returns {*} The current value. */
  static getPortraitSizeItem() {
    return game.settings.get(CONSTANTS.MODULE_ID, "portraitSizeItem");
  }
  /** Write the `portraitSizeItem` module setting. @param {*} value The new value. @returns {void} */
  static setPortraitSizeItem(value) {
    game.settings.set(CONSTANTS.MODULE_ID, "portraitSizeItem", value);
  }
  /** Read the `borderShape` module setting. @returns {*} The current value. */
  static getBorderShape() {
    return game.settings.get(CONSTANTS.MODULE_ID, "borderShape");
  }
  /** Write the `borderShape` module setting. @param {*} value The new value. @returns {void} */
  static setBorderShape(value) {
    game.settings.set(CONSTANTS.MODULE_ID, "borderShape", value);
  }
  /** Read the `useUserColorAsBorderColor` module setting. @returns {*} The current value. */
  static getUseUserColorAsBorderColor() {
    return game.settings.get(CONSTANTS.MODULE_ID, "useUserColorAsBorderColor");
  }
  /** Write the `useUserColorAsBorderColor` module setting. @param {*} value The new value. @returns {void} */
  static setUseUserColorAsBorderColor(value) {
    game.settings.set(CONSTANTS.MODULE_ID, "useUserColorAsBorderColor", value);
  }
  /** Read the `borderColor` module setting. @returns {*} The current value. */
  static getBorderColor() {
    return game.settings.get(CONSTANTS.MODULE_ID, "borderColor");
  }
  /** Write the `borderColor` module setting. @param {*} value The new value. @returns {void} */
  static setBorderColor(value) {
    game.settings.set(CONSTANTS.MODULE_ID, "borderColor", value);
  }
  /** Read the `borderWidth` module setting. @returns {*} The current value. */
  static getBorderWidth() {
    return game.settings.get(CONSTANTS.MODULE_ID, "borderWidth");
  }
  /** Write the `borderWidth` module setting. @param {*} value The new value. @returns {void} */
  static setBorderWidth(value) {
    game.settings.set(CONSTANTS.MODULE_ID, "borderWidth", value);
  }
  /** Read the `useUserColorAsChatBackgroundColor` module setting. @returns {*} The current value. */
  static getUseUserColorAsChatBackgroundColor() {
    return game.settings.get(CONSTANTS.MODULE_ID, "useUserColorAsChatBackgroundColor");
  }
  /** Write the `useUserColorAsChatBackgroundColor` module setting. @param {*} value The new value. @returns {void} */
  static setUseUserColorAsChatBackgroundColor(value) {
    game.settings.set(CONSTANTS.MODULE_ID, "useUserColorAsChatBackgroundColor", value);
  }
  /** Read the `useUserColorAsChatBorderColor` module setting. @returns {*} The current value. */
  static getUseUserColorAsChatBorderColor() {
    return game.settings.get(CONSTANTS.MODULE_ID, "useUserColorAsChatBorderColor");
  }
  /** Write the `useUserColorAsChatBorderColor` module setting. @param {*} value The new value. @returns {void} */
  static setUseUserColorAsChatBorderColor(value) {
    game.settings.set(CONSTANTS.MODULE_ID, "useUserColorAsChatBorderColor", value);
  }
  // static getFlavorNextToPortrait() {
  // 	return <boolean>game.settings.get(CONSTANTS.MODULE_ID, "flavorNextToPortrait");
  // }
  // static setFlavorNextToPortrait(value: boolean) {
  // 	game.settings.set(CONSTANTS.MODULE_ID, "flavorNextToPortrait", value);
  // }
  /** Read the `forceNameSearch` module setting. @returns {*} The current value. */
  static getForceNameSearch() {
    return game.settings.get(CONSTANTS.MODULE_ID, "forceNameSearch");
  }
  /** Write the `forceNameSearch` module setting. @param {*} value The new value. @returns {void} */
  static setForceNameSearch(value) {
    game.settings.set(CONSTANTS.MODULE_ID, "forceNameSearch", value);
  }
  // static getHoverTooltip() {
  //     return <boolean>game.settings.get(CONSTANTS.MODULE_ID, 'hoverTooltip');
  // }
  // static setHoverTooltip(value:boolean) {
  //     game.settings.set(CONSTANTS.MODULE_ID,'hoverTooltip',value);
  // }
  /** Read the `textSizeName` module setting. @returns {*} The current value. */
  static getTextSizeName() {
    return game.settings.get(CONSTANTS.MODULE_ID, "textSizeName");
  }
  /** Write the `textSizeName` module setting. @param {*} value The new value. @returns {void} */
  static setTextSizeName(value) {
    game.settings.set(CONSTANTS.MODULE_ID, "textSizeName", value);
  }
  /** Read the `displaySetting` module setting. @returns {*} The current value. */
  static getDisplaySetting() {
    return game.settings.get(CONSTANTS.MODULE_ID, "displaySetting");
  }
  /** Write the `displaySetting` module setting. @param {*} value The new value. @returns {void} */
  static setDisplaySetting(value) {
    game.settings.set(CONSTANTS.MODULE_ID, "displaySetting", value);
  }
  /** Read the `useAvatarImage` module setting. @returns {*} The current value. */
  static getUseAvatarImage() {
    return game.settings.get(CONSTANTS.MODULE_ID, "useAvatarImage");
  }
  /** Write the `useAvatarImage` module setting. @param {*} value The new value. @returns {void} */
  static setUseAvatarImage(value) {
    game.settings.set(CONSTANTS.MODULE_ID, "useAvatarImage", value);
  }
  /** Read the `displayPlayerName` module setting. @returns {*} The current value. */
  static getDisplayPlayerName() {
    return game.settings.get(CONSTANTS.MODULE_ID, "displayPlayerName");
  }
  /** Write the `displayPlayerName` module setting. @param {*} value The new value. @returns {void} */
  static setDisplayPlayerName(value) {
    game.settings.set(CONSTANTS.MODULE_ID, "displayPlayerName", value);
  }
  //   static getDisplayUnknown() {
  //     return game.settings.get(CONSTANTS.MODULE_ID, "displayUnknown");
  //   }
  //   static setDisplayUnknown(value) {
  //     game.settings.set(CONSTANTS.MODULE_ID, "displayUnknown", value);
  //   }
  //   static getDisplayUnknownPlaceHolderActorName() {
  //     return game.settings.get(CONSTANTS.MODULE_ID, "displayUnknownPlaceHolderActorName");
  //   }
  //   static setDisplayUnknownPlaceHolderActorName(value) {
  //     game.settings.set(CONSTANTS.MODULE_ID, "displayUnknownPlaceHolderActorName", value);
  //   }
  //   static getDisplayUnknownPlaceHolderItemName() {
  //     return game.settings.get(CONSTANTS.MODULE_ID, "displayUnknownPlaceHolderItemName");
  //   }
  //   static setDisplayUnknownPlaceHolderItemName(value) {
  //     game.settings.set(CONSTANTS.MODULE_ID, "displayUnknownPlaceHolderItemName", value);
  //   }
  //   static getDisplayUnknownPlaceHolderItemIcon() {
  //     return game.settings.get(CONSTANTS.MODULE_ID, "displayUnknownPlaceHolderItemIcon");
  //   }
  //   static setDisplayUnknownPlaceHolderItemIcon(value) {
  //     game.settings.set(CONSTANTS.MODULE_ID, "displayUnknownPlaceHolderItemIcon", value);
  //   }
  /** Read the `displaySettingOTHER` module setting. @returns {*} The current value. */
  static getDisplaySettingOTHER() {
    return game.settings.get(CONSTANTS.MODULE_ID, "displaySettingOTHER");
  }
  /** Write the `displaySettingOTHER` module setting. @param {*} value The new value. @returns {void} */
  static setDisplaySettingOTHER(value) {
    game.settings.set(CONSTANTS.MODULE_ID, "displaySettingOTHER", value);
  }
  /** Read the `displaySettingOOC` module setting. @returns {*} The current value. */
  static getDisplaySettingOOC() {
    return game.settings.get(CONSTANTS.MODULE_ID, "displaySettingOOC");
  }
  /** Write the `displaySettingOOC` module setting. @param {*} value The new value. @returns {void} */
  static setDisplaySettingOOC(value) {
    game.settings.set(CONSTANTS.MODULE_ID, "displaySettingOOC", value);
  }
  /** Read the `displaySettingIC` module setting. @returns {*} The current value. */
  static getDisplaySettingIC() {
    return game.settings.get(CONSTANTS.MODULE_ID, "displaySettingIC");
  }
  /** Write the `displaySettingIC` module setting. @param {*} value The new value. @returns {void} */
  static setDisplaySettingIC(value) {
    game.settings.set(CONSTANTS.MODULE_ID, "displaySettingIC", value);
  }
  /** Read the `displaySettingEMOTE` module setting. @returns {*} The current value. */
  static getDisplaySettingEMOTE() {
    return game.settings.get(CONSTANTS.MODULE_ID, "displaySettingEMOTE");
  }
  /** Write the `displaySettingEMOTE` module setting. @param {*} value The new value. @returns {void} */
  static setDisplaySettingEMOTE(value) {
    game.settings.set(CONSTANTS.MODULE_ID, "displaySettingEMOTE", value);
  }
  /** Read the `displaySettingWHISPER` module setting. @returns {*} The current value. */
  static getDisplaySettingWHISPER() {
    return game.settings.get(CONSTANTS.MODULE_ID, "displaySettingWHISPER");
  }
  /** Write the `displaySettingWHISPER` module setting. @param {*} value The new value. @returns {void} */
  static setDisplaySettingWHISPER(value) {
    game.settings.set(CONSTANTS.MODULE_ID, "displaySettingWHISPER", value);
  }
  /** Read the `displaySettingROLL` module setting. @returns {*} The current value. */
  static getDisplaySettingROLL() {
    return game.settings.get(CONSTANTS.MODULE_ID, "displaySettingROLL");
  }
  /** Write the `displaySettingROLL` module setting. @param {*} value The new value. @returns {void} */
  static setDisplaySettingROLL(value) {
    game.settings.set(CONSTANTS.MODULE_ID, "displaySettingROLL", value);
  }
  /** Read the `displaySettingWhisperToOther` module setting. @returns {*} The current value. */
  static getDisplaySettingWhisperToOther() {
    return game.settings.get(CONSTANTS.MODULE_ID, "displaySettingWhisperToOther");
  }
  /** Write the `displaySettingWhisperToOther` module setting. @param {*} value The new value. @returns {void} */
  static setDisplaySettingWhisperToOther(value) {
    game.settings.set(CONSTANTS.MODULE_ID, "displaySettingWhisperToOther", value);
  }
  // static getCustomStylingMessageSystem() {
  //   return <boolean>game.settings.get(CONSTANTS.MODULE_ID, 'customStylingMessageSystem');
  // }
  // static setCustomStylingMessageSystem(value: boolean) {
  //   game.settings.set(CONSTANTS.MODULE_ID, 'customStylingMessageSystem', value);
  // }
  /** Read the `customStylingMessageText` module setting. @returns {*} The current value. */
  static getCustomStylingMessageText() {
    return game.settings.get(CONSTANTS.MODULE_ID, "customStylingMessageText");
  }
  /** Write the `customStylingMessageText` module setting. @param {*} value The new value. @returns {void} */
  static setCustomStylingMessageText(value) {
    game.settings.set(CONSTANTS.MODULE_ID, "customStylingMessageText", value);
  }
  /** Read the `customStylingMessageImage` module setting. @returns {*} The current value. */
  static getCustomStylingMessageImage() {
    return game.settings.get(CONSTANTS.MODULE_ID, "customStylingMessageImage");
  }
  /** Write the `customStylingMessageImage` module setting. @param {*} value The new value. @returns {void} */
  static setCustomStylingMessageImage(value) {
    game.settings.set(CONSTANTS.MODULE_ID, "customStylingMessageImage", value);
  }
  /** Read the `displayMessageTag` module setting. @returns {*} The current value. */
  static getDisplayMessageTag() {
    return game.settings.get(CONSTANTS.MODULE_ID, "displayMessageTag");
  }
  /** Write the `displayMessageTag` module setting. @param {*} value The new value. @returns {void} */
  static setDisplayMessageTag(value) {
    game.settings.set(CONSTANTS.MODULE_ID, "displayMessageTag", value);
  }
  // static getDisplayMessageTagNextToName() {
  // 	return <boolean>game.settings.get(CONSTANTS.MODULE_ID, "displayMessageTagNextToName");
  // }
  // static setDisplayMessageTagNextToName(value: boolean) {
  // 	game.settings.set(CONSTANTS.MODULE_ID, "displayMessageTagNextToName", value);
  // }
  /** Read the `useImageReplacer` module setting. @returns {*} The current value. */
  static getUseImageReplacer() {
    return game.settings.get(CONSTANTS.MODULE_ID, "useImageReplacer");
  }
  /** Write the `useImageReplacer` module setting. @param {*} value The new value. @returns {void} */
  static setUseImageReplacer(value) {
    game.settings.set(CONSTANTS.MODULE_ID, "useImageReplacer", value);
  }
  /** Read the `useImageReplacerDamageType` module setting. @returns {*} The current value. */
  static getUseImageReplacerDamageType() {
    return game.settings.get(CONSTANTS.MODULE_ID, "useImageReplacerDamageType");
  }
  /** Write the `useImageReplacerDamageType` module setting. @param {*} value The new value. @returns {void} */
  static setUseImageReplacerDamageType(value) {
    game.settings.set(CONSTANTS.MODULE_ID, "useImageReplacerDamageType", value);
  }
  /** Read the `applyOnCombatTracker` module setting. @returns {*} The current value. */
  static getApplyOnCombatTracker() {
    return game.settings.get(CONSTANTS.MODULE_ID, "applyOnCombatTracker");
  }
  /** Write the `applyOnCombatTracker` module setting. @param {*} value The new value. @returns {void} */
  static setApplyOnCombatTracker(value) {
    game.settings.set(CONSTANTS.MODULE_ID, "applyOnCombatTracker", value);
  }
  // static getApplyPreCreateChatMessagePatch() {
  // 	return <boolean>game.settings.get(CONSTANTS.MODULE_ID, "applyPreCreateChatMessagePatch");
  // }
  // static setApplyPreCreateChatMessagePatch(value: boolean) {
  // 	game.settings.set(CONSTANTS.MODULE_ID, "applyPreCreateChatMessagePatch", value);
  // }
  /** Read the `disablePortraitForAliasGmMessage` module setting. @returns {*} The current value. */
  static getDisablePortraitForAliasGmMessage() {
    return game.settings.get(CONSTANTS.MODULE_ID, "disablePortraitForAliasGmMessage");
  }
  /** Write the `disablePortraitForAliasGmMessage` module setting. @param {*} value The new value. @returns {void} */
  static setDisablePortraitForAliasGmMessage(value) {
    game.settings.set(CONSTANTS.MODULE_ID, "disablePortraitForAliasGmMessage", value);
  }
  /** Read the `setUpPortraitForAliasGmMessage` module setting. @returns {*} The current value. */
  static getSetUpPortraitForAliasGmMessage() {
    return game.settings.get(CONSTANTS.MODULE_ID, "setUpPortraitForAliasGmMessage");
  }
  /** Write the `setUpPortraitForAliasGmMessage` module setting. @param {*} value The new value. @returns {void} */
  static setSetUpPortraitForAliasGmMessage(value) {
    game.settings.set(CONSTANTS.MODULE_ID, "setUpPortraitForAliasGmMessage", value);
  }
}
