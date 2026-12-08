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
  SYSTEM_ID: "pf2e",
  /**
   * Labels of CONFIG.PF2E.damageTypes. Bleed and spirit have no icon in the module assets.
   */
  imageReplacerDamageType: [
    { name: "PF2E.TraitAcid", icon: asset("acid.svg") },
    { name: "PF2E.TraitBludgeoning", icon: asset("bludgeoning.svg") },
    { name: "PF2E.TraitCold", icon: asset("cold.svg") },
    { name: "PF2E.TraitElectricity", icon: asset("lightning.svg") },
    { name: "PF2E.TraitFire", icon: asset("fire.svg") },
    { name: "PF2E.TraitForce", icon: asset("force.svg") },
    { name: "PF2E.TraitMental", icon: asset("psychic.svg") },
    { name: "PF2E.TraitPiercing", icon: asset("piercing.svg") },
    { name: "PF2E.TraitPoison", icon: asset("poison.svg") },
    { name: "PF2E.TraitSlashing", icon: asset("slashing.svg") },
    { name: "PF2E.TraitSonic", icon: asset("thunder.svg") },
    { name: "PF2E.TraitVitality", icon: asset("radiant.svg") },
    { name: "PF2E.TraitVoid", icon: asset("necrotic.svg") },
    { name: "PF2E.TraitUntyped", icon: asset("non_magical_physical.svg") },
  ],
  /**
   * Labels of the pf2e weapon traits. The module ships no icon for these traits, so a world
   * that wants them provides the icons through the imageReplacerWeaponProperties setting.
   */
  imageReplacerWeaponProperties: [],
  /**
   * Labels of the pf2e abilities, saves, skills and perception checks.
   */
  imageReplacerIconizer: [
    { name: "PF2E.AbilityStr", icon: asset("strength.svg") },
    { name: "PF2E.AbilityDex", icon: asset("dexterity.svg") },
    { name: "PF2E.AbilityCon", icon: asset("constitution.svg") },
    { name: "PF2E.AbilityInt", icon: asset("intelligence.svg") },
    { name: "PF2E.AbilityWis", icon: asset("wisdom.svg") },
    { name: "PF2E.AbilityCha", icon: asset("charisma.svg") },
    { name: "PF2E.AbilityFlaw", icon: asset("flaw.svg") },
    { name: "PF2E.AbilityFree", icon: asset("free.svg") },
    { name: "PF2E.SavesFortitude", icon: asset("constitution.svg") },
    { name: "PF2E.SavesReflex", icon: asset("dexterity.svg") },
    { name: "PF2E.SavesWill", icon: asset("wisdom.svg") },
    { name: "PF2E.Skill.Acrobatics", icon: asset("acrobatics.svg") },
    { name: "PF2E.Skill.Arcana", icon: asset("arcana.svg") },
    { name: "PF2E.Skill.Athletics", icon: asset("athletics.svg") },
    { name: "PF2E.Skill.Crafting", icon: asset("crafting.svg") },
    { name: "PF2E.Skill.Deception", icon: asset("deception.svg") },
    { name: "PF2E.Skill.Diplomacy", icon: asset("diplomacy.svg") },
    { name: "PF2E.Skill.Intimidation", icon: asset("intimidation.svg") },
    { name: "PF2E.Skill.Medicine", icon: asset("medicine.svg") },
    { name: "PF2E.Skill.Nature", icon: asset("nature.svg") },
    { name: "PF2E.Skill.Occultism", icon: asset("occultism.svg") },
    { name: "PF2E.Skill.Performance", icon: asset("performance.svg") },
    { name: "PF2E.Skill.Religion", icon: asset("religion.svg") },
    { name: "PF2E.Skill.Society", icon: asset("society.svg") },
    { name: "PF2E.Skill.Stealth", icon: asset("stealth.svg") },
    { name: "PF2E.Skill.Survival", icon: asset("survival.svg") },
    { name: "PF2E.Skill.Thievery", icon: asset("thievery.svg") },
    { name: "PF2E.PerceptionLabel", icon: asset("perception.svg") },
  ],
};
