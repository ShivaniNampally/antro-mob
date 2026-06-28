import { LanguageDetectorAsyncModule } from "i18next";
import * as RNLocalize from "react-native-localize";
import { resources } from "./i18n";

const customLanguageDetector: LanguageDetectorAsyncModule = {
  type: "languageDetector",
  async: true,
  init: () => {},
  detect: (callback: any) => {
    try {
      const locales = RNLocalize.getLocales();
      if (locales && locales?.length > 0) {
        const language = locales[0]?.languageCode;
        if (language in resources) {
          callback(language);
        } else {
          callback("en");
        }
      } else {
        callback("en");
      }
    } catch (error) {
      console.error("Error detecting language:", error);
      callback("en");
    }
  },
  cacheUserLanguage: () => {},
};
export default customLanguageDetector;
