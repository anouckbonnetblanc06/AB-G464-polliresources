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
    resourceOther: "Other",
    memoryResources:"Resources available here",
    memorySuitableSpace:"Pollinators are welcome here !",
    memoryAlert:"Alert !",
    memoryTitle:"Add a point",
    downloadPoints:"Download points (GeoJSON)",
    controlLayerTitle:"Green Streets",
    controlLayerGC:"%streets in very good conditions",
    controlLayerGS:"greenstreets"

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
    resourceOther: "Autre",
    memoryResources:"Ressources disponibles ici",
    memorySuitableSpace:"Les pollinisateurs sont les bienvenus ici !",
    memoryAlert:"Alerte !",
    memoryTitle:"Ajouter un point",
    downloadPoints:"Télécharger les points (GeoJSON)",
    controlLayerTitle:"Ruelles vertes",
    controlLayerGC:"%ruelles en très bon état",
    controlLayerGS:"ruelles vertes"
  },
  
};


const language = document.documentElement.lang === "fr" ? "fr" : "en";

window.t = function (key) {
  return messages[language][key] ?? messages.en[key] ?? key;
};