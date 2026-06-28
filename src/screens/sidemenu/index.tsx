import React, { useEffect, useState } from "react";
import {
  View,
  TouchableOpacity,
  ScrollView,
  BackHandler,
  SafeAreaView,
  I18nManager,
  Platform,
  Modal,
} from "react-native";
import { useDispatch, useSelector } from "react-redux";
import i18n from "i18next";
import AsyncStorage from "@react-native-async-storage/async-storage";
import RNRestart from "react-native-restart";
import FastImage from "react-native-fast-image";
import { useTranslation } from "react-i18next";
import LinearGradient from "react-native-linear-gradient";

//local imports
import styles from "./styles";
import {
  AddressCrd,
  ArabicIcon,
  BackIcon,
  ChevronRight,
  Close_New,
  ComingSoon,
  Document,
  EnglishIcon,
  LanguageIcon,
  Person,
  Privacy,
  Saved,
  Setting,
  Terms,
  TickMark,
  UserIcon,
  Userverified,
} from "../../assets/svg";
import { normalize } from "../../utils/normalize";
import FooterNavbar from "../../components/footer-navbar";
import { SCREEN_NAMES } from "../../constants";
import { ActionSheet, Button, Text } from "../../components";
import Header from "../../components/header";
import { setActiveBottomTabIndex } from "../../redux/reducers/login";
import { appColor } from "../../constants/colors";
import {
  selectPermissions,
  setSelectedLanguage,
} from "../../redux/reducers/permissions";

const SideMenuItem = ({ onPress, Icon, title, label }: any) => {
  const { selectedLanguage } = useSelector(selectPermissions);
  return (
    <TouchableOpacity style={styles.row} onPress={onPress}>
      <View style={styles.itemLeft}>
        <Icon style={selectedLanguage == "ar" ? styles.Icon : null} />

        <View>
          <Text fontSize="16" fontWeight="bold" lineHeight="20" pl="4">
            {title}
          </Text>
          <Text fontSize="12" fontWeight="regular" lineHeight="15" pl="4">
            {label}
          </Text>
        </View>
      </View>
      <View style={styles.itemRight}>
        {selectedLanguage == "en" ? <ChevronRight /> : <BackIcon />}
      </View>
    </TouchableOpacity>
  );
};

const SideMenu = ({ navigation }: any) => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const { activeProfile, user_data } = useSelector((state: any) => state.login);
  const { selectedLanguage } = useSelector((state: any) => state.permissions);
  const [isActionSheetOpen, setIsActionSheetOpen] = useState(false);
  const [tempSelectedLanguage, setTempSelectedLanguage] =
    useState(selectedLanguage);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    const backAction = () => {
      navigation.navigate(SCREEN_NAMES.home);
      dispatch(setActiveBottomTabIndex(0));
      return true;
    };

    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      backAction
    );
    return () => backHandler.remove();
  }, [dispatch, navigation]);
  const languageData = [
    { value: "en", label: "English" },
    {
      value: "ar",
      label: i18n.language === "ar" ? "العربية" : "\u202B (Arabic) عربي\u202C",
    },
  ];
  const navigateToScreen = (screenName: string) => {
    navigation.navigate(screenName);
    dispatch(setActiveBottomTabIndex(0));
  };
  const userName = user_data?.full_name
    ? user_data?.full_name
    : user_data?.username;

  const handleLanguageChange = async (language: string) => {
    const currentLanguage = i18n.language;
    const isRTL = language === "ar";

    try {
      dispatch(setSelectedLanguage(language));
      await AsyncStorage.setItem("LANGUAGE", language);
      await i18n.changeLanguage(language);
      if (I18nManager.isRTL !== isRTL) {
        I18nManager.allowRTL(isRTL);
        I18nManager.forceRTL(isRTL);

        if (currentLanguage !== language) {
          setTimeout(() => {
            RNRestart.Restart();
          }, 300);
        }
      }
    } catch (error) {
      console.log("Error changing language:", error);
    }
  };

  const renderLanguageSelectModal = () => (
    <ActionSheet
      isOpen={isActionSheetOpen}
      onClose={() => setIsActionSheetOpen(false)}
    >
      <View style={styles.bottomSheetMainView}>
        <View style={[styles.titleContainer]}>
          <Text style={styles.titleText}>
            {t("Texts.Intro.ChooseLanguage")}
          </Text>
          <Text style={styles.subText}>
            {t("Texts.Intro.LanguageUpdateInfo")}
          </Text>
        </View>
        {languageData?.map((language, index) => (
          <TouchableOpacity
            key={index}
            onPress={() => setTempSelectedLanguage(language.value)}
          >
            <View style={styles.languageOptionContainer}>
              <View
                style={[
                  styles.circleIndicator,
                  tempSelectedLanguage == language.value &&
                    styles.selectedCircle,
                ]}
              >
                {tempSelectedLanguage == language.value && (
                  <TickMark color={appColor.white} />
                )}
              </View>
              <View style={styles.languageOptionContainer}>
                {language.value === "en" ? (
                  <EnglishIcon width={24} height={24} style={styles.margin} />
                ) : (
                  <ArabicIcon width={24} height={24} style={styles.margin} />
                )}
              </View>
              <Text style={styles.actionSheetItemText}>{language.label}</Text>
            </View>
          </TouchableOpacity>
        ))}
        <LinearGradient
          colors={appColor.gradientBtnColors}
          style={styles.confirmButton}
        >
          <TouchableOpacity
            onPress={() => {
              setIsActionSheetOpen(false);
              handleLanguageChange(tempSelectedLanguage);
            }}
          >
            <Text style={styles.center}>{t("Texts.Intro.Confirm")}</Text>
          </TouchableOpacity>
        </LinearGradient>
      </View>
    </ActionSheet>
  );

  return (
    <SafeAreaView style={styles.container}>
      <Header
        showBackArrow
        screenName={t("Texts.SideMenu.Menu")}
        onPressBack={() => navigateToScreen(SCREEN_NAMES.home)}
      />
      <ScrollView nestedScrollEnabled style={styles.scroll}>
        <TouchableOpacity
          onPress={() =>
            navigation.navigate(SCREEN_NAMES.userDetails, {
              comingFrom: "user_details",
            })
          }
        >
          <View
            style={[
              styles.headerRow,
              {
                marginLeft:
                  Platform.OS == "ios" && selectedLanguage == "ar"
                    ? normalize(50)
                    : 0,
              },
            ]}
          >
            <View style={styles.itemLeft}>
              {user_data?.image ? (
                <FastImage
                  source={{ uri: user_data?.image }}
                  style={styles.cardProfileImage}
                  resizeMode={FastImage.resizeMode.cover}
                />
              ) : (
                <UserIcon width={normalize(62)} height={normalize(62)} />
              )}
              <View style={styles.profileView}>
                <View style={styles.userProfileViewRow}>
                  <Text
                    fontSize="18"
                    fontWeight="semibold"
                    lineHeight="22"
                    ellipsizeMode="tail"
                    numberOfLines={1}
                    textAlign={"left"}
                    style={styles.username}
                  >
                    {userName}
                  </Text>
                  {activeProfile?.verified_by_antro && (
                    <Userverified style={styles.userVerified} />
                  )}
                </View>
                <Text
                  fontSize="12"
                  fontWeight="regular"
                  lineHeight="15"
                  pt="2"
                  textAlign={"left"}
                  ellipsizeMode="tail"
                  numberOfLines={1}
                  style={styles.email}
                >
                  {user_data?.email
                    ? user_data?.email
                    : user_data?.phone_number}
                </Text>
              </View>
            </View>
          </View>
        </TouchableOpacity>

        <View
          style={[
            styles.headerColumn,
            {
              marginLeft:
                Platform.OS == "ios" && selectedLanguage == "ar"
                  ? normalize(50)
                  : 0,
            },
          ]}
        >
          <Text style={styles.title}>{t("Texts.SideMenu.Account")}</Text>
          <SideMenuItem
            onPress={() => navigation.navigate(SCREEN_NAMES.myProfile)}
            Icon={Person}
            title={t("Texts.SideMenu.MyProfiles")}
            label={t("Texts.SideMenu.ProfileLabel")}
          />
          <SideMenuItem
            onPress={() => navigation.navigate(SCREEN_NAMES.addressBook)}
            Icon={AddressCrd}
            title={t("Texts.SideMenu.AddressBook")}
            label={t("Texts.SideMenu.AddressLabel")}
          />
          <SideMenuItem
            onPress={() => navigation.navigate(SCREEN_NAMES.savedProfiles)}
            Icon={Saved}
            title={t("Texts.SideMenu.SavedProfiles")}
            label={t("Texts.SideMenu.SavedLabel")}
          />
          {!activeProfile?.Profile_Verification?.is_corporate_ind && (
            <SideMenuItem
              onPress={() => navigation.navigate(SCREEN_NAMES.documentsScreen)}
              Icon={Document}
              title={t("Texts.SideMenu.UserDocuments")}
              label={t("Texts.SideMenu.UserDocumentLabel")}
            />
          )}
          <SideMenuItem
            onPress={() => setIsActionSheetOpen(true)}
            Icon={LanguageIcon}
            title={t("Texts.SideMenu.LanguagePreference")}
            label={t("Texts.SideMenu.LanguagePreferenceLabel")}
          />
        </View>

        <View
          style={{
            ...styles.headerColumn,
            marginBottom: normalize(40),
            marginLeft:
              Platform.OS == "ios" && selectedLanguage == "ar"
                ? normalize(50)
                : 0,
          }}
        >
          <Text style={styles.title}>{t("Texts.SideMenu.General")}</Text>
          <SideMenuItem
            onPress={() => navigation.navigate(SCREEN_NAMES.settingScreen)}
            Icon={Setting}
            title={t("Texts.SideMenu.Settings")}
            label={t("Texts.SideMenu.SettingsLabel")}
          />
          <SideMenuItem
            onPress={() => navigation.navigate(SCREEN_NAMES.privacyPolicy)}
            Icon={Privacy}
            title={t("Texts.SideMenu.PrivacyPolicy")}
            label={t("Texts.SideMenu.PrivacyLabel")}
          />
          <SideMenuItem
            onPress={() => {
              setShowModal(true);
            }}
            Icon={Terms}
            title={t("Texts.SideMenu.TermsConditions")}
            label={t("Texts.SideMenu.TermsLabel")}
          />
        </View>
      </ScrollView>
      {renderLanguageSelectModal()}
      <FooterNavbar />
      <Modal
        visible={showModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <TouchableOpacity
              style={styles.close}
              onPress={() => setShowModal(false)}
            >
              <Close_New />
            </TouchableOpacity>
            <ComingSoon style={styles.logo} />
            <Text style={styles.label}>{t("Texts.ComingSoon.Title")}</Text>
            <Text style={styles.subtitle}>
              {t("Texts.ComingSoon.SubTitle")}
            </Text>
            <Button
              text={t("Texts.ComingSoon.Notify")}
              onPress={() => setShowModal(false)}
              style={styles.button}
            />
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

export default SideMenu;
