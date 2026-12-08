import CONSTANTS from "../constants.js";

/**
 * Build the module path of a shipped icon.
 * @param {string} file The file name inside the assets directory.
 * @returns {string} The module relative path.
 */
function asset(file) {
  return `modules/${CONSTANTS.MODULE_ID}/assets/${file}`;
}

export default {
  SYSTEM_ID: "dnd5e",
  /**
   * Labels of CONFIG.DND5E.damageTypes, see https://github.com/game-icons/icons/issues/516
   */
  imageReplacerDamageType: [
    { name: "DND5E.DAMAGE.Type.Acid", icon: asset("acid.svg") },
    { name: "DND5E.DAMAGE.Type.Bludgeoning", icon: asset("bludgeoning.svg") },
    { name: "DND5E.DAMAGE.Type.Cold", icon: asset("cold.svg") },
    { name: "DND5E.DAMAGE.Type.Fire", icon: asset("fire.svg") },
    { name: "DND5E.DAMAGE.Type.Force", icon: asset("force.svg") },
    { name: "DND5E.DAMAGE.Type.Lightning", icon: asset("lightning.svg") },
    { name: "DND5E.DAMAGE.Type.Necrotic", icon: asset("necrotic.svg") },
    { name: "DND5E.DAMAGE.Type.Piercing", icon: asset("piercing.svg") },
    { name: "DND5E.DAMAGE.Type.Poison", icon: asset("poison.svg") },
    { name: "DND5E.DAMAGE.Type.Psychic", icon: asset("psychic.svg") },
    { name: "DND5E.DAMAGE.Type.Radiant", icon: asset("radiant.svg") },
    { name: "DND5E.DAMAGE.Type.Slashing", icon: asset("slashing.svg") },
    { name: "DND5E.DAMAGE.Type.Thunder", icon: asset("thunder.svg") },
  ],
  /**
   * Labels of CONFIG.DND5E.itemProperties. The module ships no icon for these properties,
   * so a world that wants them provides the icons through the imageReplacerWeaponProperties
   * setting; the keys below stay valid either way.
   */
  imageReplacerWeaponProperties: [
    { name: "DND5E.ITEM.Property.Adamantine", icon: "" },
    { name: "DND5E.ITEM.Property.Ammunition", icon: "" },
    { name: "DND5E.ITEM.Property.Finesse", icon: "" },
    { name: "DND5E.ITEM.Property.Firearm", icon: "" },
    { name: "DND5E.ITEM.Property.Focus", icon: "" },
    { name: "DND5E.ITEM.Property.Heavy", icon: "" },
    { name: "DND5E.ITEM.Property.Light", icon: "" },
    { name: "DND5E.ITEM.Property.Loading", icon: "" },
    { name: "DND5E.ITEM.Property.Magical", icon: "" },
    { name: "DND5E.ITEM.Property.Reach", icon: "" },
    { name: "DND5E.ITEM.Property.Reload", icon: "" },
    { name: "DND5E.ITEM.Property.Returning", icon: "" },
    { name: "DND5E.ITEM.Property.Silvered", icon: "" },
    { name: "DND5E.ITEM.Property.Special", icon: "" },
    { name: "DND5E.ITEM.Property.Thrown", icon: "" },
    { name: "DND5E.ITEM.Property.TwoHanded", icon: "" },
    { name: "DND5E.ITEM.Property.Versatile", icon: "" },
  ],
  /**
   * Labels of the dnd5e skills, tools, abilities and rest cards,
   * see https://github.com/game-icons/icons/issues/516
   */
  imageReplacerIconizer: [
    { name: "DND5E.DamageRoll", icon: asset("damage_roll.svg") },
    { name: "DND5E.AttackRoll", icon: asset("attack_roll.svg") },
    { name: "DND5E.SkillAcr", icon: asset("acrobatics.svg") },
    { name: "DND5E.SkillAni", icon: asset("animal_handling.svg") },
    { name: "DND5E.SkillArc", icon: asset("arcana.svg") },
    { name: "DND5E.SkillAth", icon: asset("athletics.svg") },
    { name: "DND5E.SkillDec", icon: asset("deception.svg") },
    { name: "DND5E.SkillHis", icon: asset("history.svg") },
    { name: "DND5E.SkillIns", icon: asset("insight.svg") },
    { name: "DND5E.SkillItm", icon: asset("intimidation.svg") },
    { name: "DND5E.SkillInv", icon: asset("investigation.svg") },
    { name: "DND5E.SkillMed", icon: asset("medicine.svg") },
    { name: "DND5E.SkillNat", icon: asset("nature.svg") },
    { name: "DND5E.SkillPrc", icon: asset("perception.svg") },
    { name: "DND5E.SkillPrf", icon: asset("performance.svg") },
    { name: "DND5E.SkillPer", icon: asset("persuasion.svg") },
    { name: "DND5E.SkillRel", icon: asset("religion.svg") },
    { name: "DND5E.SkillSlt", icon: asset("sleight_of_hand.svg") },
    { name: "DND5E.SkillSte", icon: asset("stealth.svg") },
    { name: "DND5E.SkillSur", icon: asset("survival.svg") },
    { name: "DND5E.ToolArtisans", icon: asset("artisan_s_tools.svg") },
    { name: "DND5E.ToolDisguiseKit", icon: asset("disguise_kit.svg") },
    { name: "DND5E.ToolForgeryKit", icon: asset("forgery_kit.svg") },
    { name: "DND5E.ToolGamingSet", icon: asset("gaming_set.svg") },
    { name: "DND5E.ToolHerbalismKit", icon: asset("herbalism_kit.svg") },
    { name: "DND5E.ToolMusicalInstrument", icon: asset("musical_instrument.svg") },
    { name: "DND5E.ToolNavigators", icon: asset("navigator_s_tools.svg") },
    { name: "DND5E.ToolPoisonersKit", icon: asset("poisoner_s_kit.svg") },
    { name: "DND5E.ToolThieves", icon: asset("thieves_tools.svg") },
    { name: "DND5E.REST.Short.Label", icon: asset("short_rest.svg") },
    { name: "DND5E.REST.Long.Label", icon: asset("long_rest.svg") },
    { name: "DND5E.DeathSave", icon: asset("death_saves.svg") },
    { name: "DND5E.AbilityStr", icon: asset("strength.svg") },
    { name: "DND5E.AbilityDex", icon: asset("dexterity.svg") },
    { name: "DND5E.AbilityCon", icon: asset("constitution.svg") },
    { name: "DND5E.AbilityInt", icon: asset("intelligence.svg") },
    { name: "DND5E.AbilityWis", icon: asset("wisdom.svg") },
    { name: "DND5E.AbilityCha", icon: asset("charisma.svg") },
    { name: "DND5E.Initiative", icon: asset("initiative.svg") },
  ],
};
