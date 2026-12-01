const messages = {
  en: {
    mapLegend: "Map legend",
    streetLegendTitle: "Green streets in a very good state and resource types",
    pct75: "75% or more",
    pct50: "50 to 74%",
    pct25: "25 to 49%",
    under25: "Under 25%",
    none: "None",
    resourceCommunityGarden: "Community Garden",
    resourceSeed: "Seed",
    resourceSeedAndTool: "Seed and Tool",
    resourceOther: "Other"
  },
  fr: {
    mapLegend: "Légende de la carte",
    streetLegendTitle: "Ruelles vertes en très bon état et types de ressources",
    pct75: "75 % ou plus",
    pct50: "50 à 74 %",
    pct25: "25 à 49 %",
    under25: "Moins de 25 %",
    none: "Aucune",
    resourceCommunityGarden: "Jardin communautaire",
    resourceSeed: "Semence",
    resourceSeedAndTool: "Semences et outils",
    resourceOther: "Autre"
  },
  
};


const language = document.documentElement.lang === "fr" ? "fr" : "en";

window.t = function (key) {
  return messages[language][key] ?? messages.en[key] ?? key;
};