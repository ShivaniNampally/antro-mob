import React, { FC, useEffect, useCallback, useState } from "react";
import { BackHandler, View, Text, TouchableOpacity, Modal } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { useDispatch, useSelector } from "react-redux";
import LinearGradient from "react-native-linear-gradient";

//local imports
import styles from "./style";
import {
  Calls,
  Calls1,
  Close_New,
  ComingSoon,
  Connect,
  Connect1,
  Explore,
  Home,
  Home1,
  Menu,
  Menu2,
} from "../../assets/svg";
import { SCREEN_NAMES } from "../../constants";
import { appColor } from "../../constants/colors";
import { setActiveBottomTabIndex } from "../../redux/reducers/login";
import { AppDispatch } from "../../redux/store";
import { useTranslation } from "react-i18next";
import Button from "../button";
interface FooterNavbarProps {}

const FooterNavbar: FC<FooterNavbarProps> = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<any>();
  const { activeTab } = useSelector((state: any) => state.login);
  const [showModal, setShowModal] = useState(false);
  const [previousTab, setPreviousTab] = useState<number>(activeTab);

  const dispatch = useDispatch<AppDispatch>();
  useEffect(() => {
    const backAction = () => {
      dispatch(setActiveBottomTabIndex(0)); // Set to home tab on back press
      navigation.navigate(SCREEN_NAMES.home);
      return true;
    };
    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      backAction
    );
    return () => backHandler.remove();
  }, [dispatch, navigation]);

  const handleTabPress = useCallback(
    (tabIndex: number, route: string) => {
      dispatch(setActiveBottomTabIndex(tabIndex));
      navigation.navigate(route);
    },
    [dispatch, navigation]
  );

  const renderGradientText = useCallback(
    (text: string, isActive: boolean) => (
      <LinearGradient
        colors={appColor?.gradientBtnColors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.gradientText}
      >
        <Text
          style={
            isActive
              ? { ...styles.transparentText, ...styles.exploreText }
              : styles.transparentText
          }
        >
          {text}
        </Text>
      </LinearGradient>
    ),
    []
  );

  const renderTabItem = useCallback(
    (
      index: number,
      route: string,
      IconActive: JSX.Element,
      IconInactive: JSX.Element,
      label: string
    ) => (
      <TouchableOpacity
        style={styles.footerNav}
        onPress={() => handleTabPress(index, route)}
      >
        {activeTab === index ? IconActive : IconInactive}
        {activeTab === index ? (
          renderGradientText(label, index === 2)
        ) : (
          <Text style={styles.menuItemLabel}>{label}</Text>
        )}
      </TouchableOpacity>
    ),
    [activeTab, handleTabPress, renderGradientText]
  );

  return (
    <View style={styles.view}>
      {renderTabItem(
        0,
        SCREEN_NAMES.home,
        <Home />,
        <Home1 />,
        t("Texts.Home.Home")
      )}
      {renderTabItem(
        1,
        SCREEN_NAMES.authenticCaller,
        <Calls />,
        <Calls1 />,
        t("Texts.Home.Calls")
      )}

      {/* Explore Tab */}
      <TouchableOpacity
        style={styles.footerNav}
        onPress={() => handleTabPress(2, SCREEN_NAMES.similarProfiles)}
      >
        <LinearGradient
          colors={appColor?.gradientBtnColors}
          style={styles.exploreView}
        >
          <Explore width={55} height={55} />
        </LinearGradient>
        {activeTab === 2 ? (
          renderGradientText(t("Texts.Home.Explore"), true)
        ) : (
          <Text style={[styles.menuItemLabel, styles.exploreUnactive]}>
            {t("Texts.Home.Explore")}
          </Text>
        )}
      </TouchableOpacity>

      {renderTabItem(
        3,
        SCREEN_NAMES.messages,
        <Connect />,
        <Connect1 />,
        t("Texts.Home.Connect")
      )}
      {renderTabItem(
        4,
        SCREEN_NAMES.sidemenu,
        <Menu />,
        <Menu2 />,
        t("Texts.Home.Menu")
      )}
      <Modal
        visible={showModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => {
          setShowModal(false);
          dispatch(setActiveBottomTabIndex(previousTab));
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <TouchableOpacity
              style={styles.closeIcon}
              onPress={() => {
                setShowModal(false);
                dispatch(setActiveBottomTabIndex(previousTab));
              }}
            >
              <Close_New />
            </TouchableOpacity>
            <ComingSoon style={styles.logo} />
            <Text style={styles.title}>{t("Texts.ComingSoon.Title")}</Text>
            <Text style={styles.subtitle}>
              {t("Texts.ComingSoon.SubTitle")}
            </Text>
            <Button
              text={t("Texts.ComingSoon.Notify")}
              onPress={() => {
                setShowModal(false);
                dispatch(setActiveBottomTabIndex(previousTab));
              }}
              style={styles.button}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default FooterNavbar;
