import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import en from "./en.json";
import ar from "./ar.json";
import customLanguageDetector from "./customLanguageDetector";

const resources = {
  en: { translation: en },
  ar: { translation: ar },
};

i18n
  .use(customLanguageDetector)
  .use(initReactI18next)
  .init({
    compatibilityJSON: "v3",
    resources,
    fallbackLng: "en",
    interpolation: {
      escapeValue: false,
    },
    saveMissing: true, // Log missing translations
    missingKeyHandler: (lng, ns, key) => {
      console.warn(`Missing translation for ${key} in ${lng}`);
    },
  });
export { resources };
export default { i18n };
