const moduleId = "pf2e-skill-paragon";

function registerSettings() {
  game.settings.register(moduleId, "skillParagonHomebrew", {
    name: "Erikku's Skill Paragon",
    hint: "This is a homebrew variant of the Skill Paragon variant rules provided in Starfinder Second Edition. At 1st level your character becomes Expert in one skill they would be trained in of their choice and gains a level 1 skill feat for that skill. At 3rd, 7th, and 15th levels, your character gains an additional skill feat for that skill, as well as an additional skill increase they can apply only for their chosen skill at 7th and 15th levels. If your character can't pick an applicable skill feat, you can pick any general feat you qualify for instead.",
    scope: "world",
    config: true,
    requiresReload: true,
    type: Boolean,
    default: false,
  });

  game.settings.register(moduleId, "skillParagon", {
    name: "Starfinder Skill Paragon",
    hint: "This is the Skill Paragon variant rule found in Starfinder Second Edition. After the player selects their character's class, they choose a specific skill. The character becomes trained in it. If they were already trained in it, they become trained in another skill instead of their chosen skill. At 3rd, 7th, and 15th levels, they gain an additional skill increase they can apply only to their chosen skill. They automatically gain all common general skill feats that specifically requires proficiency in the chosen skill as a prerequisite as soon as they qualify for those feats. If they already gain one of those feats (such as from a background or heritage), they instead gain Assurance for the chosen skill or, if they already have Assurance for that skill, a related Lore skill.",
    scope: "world",
    config: true,
    requiresReload: true,
    type: Boolean,
    default: false,
  });
}

function dev() {
  return game.modules.get(moduleId).version === "dev";
}

async function variantSkillFeats() {
  const skillParagonHomebrew = game.settings.get(moduleId, "skillParagonHomebrew");
  const skillParagon = game.settings.get(
    moduleId,
    "skillParagon",
  );

  // Add campaign feat sections if enabled
  if (skillParagonHomebrew || skillParagon) {
    const campaignFeatSections = game.settings.get(
      "pf2e",
      "campaignFeatSections",
    );
    if (skillParagon) {
      if (
        !campaignFeatSections.find(
          (section) => section.id === "skillParagonFeats",
        )
      ) {
        campaignFeatSections.push({
          id: "skillParagonFeats",
          label: "Skill Paragon",
          supported: ["skill"]
        });
      }
    }

    if (skillParagonHomebrew) {
      if (!campaignFeatSections.find((section) => section.id === "skillParagonHomebrewFeats")) {
        campaignFeatSections.push({
          id: "skillParagonHomebrewFeats",
          label: "Skill Paragon",
          supported: ["general", "skill"],
          slots: [1, 3, 7, 15],
        });
      }
    }

    await game.settings.set("pf2e", "campaignFeatSections", campaignFeatSections);
  }

  const campaignFeatSections = game.settings.get(
    "pf2e",
    "campaignFeatSections",
  );
  // ... or remove it if disabled.
  if (
    campaignFeatSections &&
    !skillParagonHomebrew &&
    campaignFeatSections.find((section) => section.id === "skillParagonHomebrewFeats")
  ) {
    campaignFeatSections.splice(
      campaignFeatSections.findIndex((section) => section.id === "skillParagonHomebrewFeats"),
      1,
    );
    await game.settings.set("pf2e", "campaignFeatSections", campaignFeatSections);
  }

  if (
    campaignFeatSections &&
    !skillParagon &&
    campaignFeatSections.find(
      (section) => section.id === "skillParagonFeats",
    )
  ) {
    campaignFeatSections.splice(
      campaignFeatSections.findIndex(
        (section) => section.id === "skillParagonFeats",
      ),
      1,
    );
    await game.settings.set("pf2e", "campaignFeatSections", campaignFeatSections);
  }
}

Hooks.on("renderCharacterSheetPF2e", async (data, html) => {
  const skillFeatSlug = data.actor.itemTypes.feat.some((f) => f.traits.has("skill"));

  const featGroupTraits = {
    "skillParagonHomebrewFeats": [skillFeatSlug].filter(entry => entry.trim() != ''),
    "skillParagonFeats": [skillFeatSlug].filter(entry => entry.trim() != '')
  };

  for (const key in featGroupTraits) {
    if (Object.prototype.hasOwnProperty.call(featGroupTraits, key)) {
      const element = featGroupTraits[key];

      if (undefined === data.actor.feats.get(key)) {
        continue;
      }
      
      data.actor.feats.get(key).filter.traits = [];

      element.forEach(trait => {
        if (data.actor.feats.get(key).filter.traits.indexOf(trait) === -1) {
          data.actor.feats.get(key).filter.traits.push(trait);
        };
      });
    }
  };
});

Hooks.once("init", () => {
  registerSettings();
});

Hooks.on("ready", () => {
  variantSkillFeats();
})