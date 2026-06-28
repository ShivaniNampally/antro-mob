import React, { useEffect } from "react";
import { I18nManager } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useDispatch } from "react-redux";
import i18n from "i18next";
import { setSelectedLanguage } from "../../redux/reducers/permissions";

/**
 * Component to initialize and set the saved language preference.
 *
 * @component
 * @example
 * return <LanguageInitializer />
 *
 * @returns {null} Does not render any UI but sets the language on app load.
 */
const LanguageInitializer: React.FC = () => {
  const dispatch = useDispatch();

  useEffect(() => {
    const loadLanguage = async () => {
      try {
        const storedLanguage = await AsyncStorage.getItem("LANGUAGE");
        if (storedLanguage) {
          await i18n.changeLanguage(storedLanguage);
          dispatch(setSelectedLanguage(storedLanguage));
          I18nManager.forceRTL(storedLanguage === "ar");
        }
      } catch (error) {
        console.error("Error loading language:", error);
      }
    };

    loadLanguage();
  }, [dispatch]);

  return null;
};

export default LanguageInitializer;
