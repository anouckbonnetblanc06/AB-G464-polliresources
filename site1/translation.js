const messages = {
  en: {
    mapLegend: "Map legend"
  },
  fr: {
    mapLegend: "Légende de la carte"
  }
};

const language = document.documentElement.lang === "fr" ? "fr" : "en";

window.t = function (key) {
  return messages[language][key] ?? messages.en[key] ?? key;
};