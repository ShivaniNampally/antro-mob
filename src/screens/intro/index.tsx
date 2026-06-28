import React, { useState, useRef, useEffect } from "react";
import {
  Dimensions,
  View,
  ScrollView,
  Text,
  TouchableOpacity,
  StatusBar,
  BackHandler,
  I18nManager,
  Modal,
  TouchableWithoutFeedback,
} from "react-native";
import LinearGradient from "react-native-linear-gradient";
import RNExitApp from "react-native-exit-app";
import FastImage from "react-native-fast-image";
import ActionSheet from "../../components/actionsheet";
import { ArabicIcon, EnglishIcon, TickMark } from "../../assets/svg";
import { useDispatch, useSelector } from "react-redux";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useTranslation } from "react-i18next";
import RNRestart from "react-native-restart";
import i18n from "i18next";

//local imports
import { SCREEN_NAMES } from "../../constants";
import { normalize } from "../../utils/normalize";
import { appColor } from "../../constants/colors";
import { styles } from "./styles";
import { Texts } from "../../constants/texts";
import {
  selectPermissions,
  setHasSeenIntro,
  setSelectedLanguage,
} from "../../redux/reducers/permissions";

const IntroScreen = ({ navigation }: any) => {
  const dispatch = useDispatch();
  const { t } = useTranslation();
  const { selectedLanguage } = useSelector(selectPermissions);
  const [sliderState, setSliderState] = useState({ currentPage: 0 });
  const [isActionSheetOpen, setIsActionSheetOpen] = useState(true);
  const [tempSelectedLanguage, setTempSelectedLanguage] =
    useState(selectedLanguage);
  const { width } = Dimensions.get("window");
  const scrollViewRef = useRef<ScrollView>(null);
  const { currentPage: pageIndex } = sliderState;

  const slides = [
    {
      key: "slide1",
      image:
        selectedLanguage === "ar"
          ? require("../../assets/images/slider1_ar.png")
          : require("../../assets/images/slider1.png"),
    },
    {
      key: "slide2",
      image:
        selectedLanguage === "ar"
          ? require("../../assets/images/slider2_ar.png")
          : require("../../assets/images/slider2.png"),
    },
    {
      key: "slide3",
      image:
        selectedLanguage === "ar"
          ? require("../../assets/images/slider3_ar.png")
          : require("../../assets/images/slider3.png"),
    },
  ];

  useEffect(() => {
    const backAction = () => {
      RNExitApp.exitApp();
      return true;
    };
    const handleBackHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      backAction
    );
    return () => handleBackHandler.remove();
  }, []);

  useEffect(() => {
    const checkFirstLaunch = async () => {
      const isFirstLaunch = await AsyncStorage.getItem("isFirstLaunch");
      if (isFirstLaunch === null) {
        setIsActionSheetOpen(true);
        await AsyncStorage.setItem("isFirstLaunch", "false");
      }
    };
    checkFirstLaunch();
  }, []);
  const languageData = [
    { value: "en", label: "English" },
    {
      value: "ar",
      label: i18n.language === "ar" ? "العربية" : "\u202B (Arabic) عربي\u202C",
    },
  ];
  const handleNextButtonPress = async () => {
    const nextPage = sliderState.currentPage + 1;

    if (nextPage < slides.length) {
      if (scrollViewRef.current) {
        scrollViewRef.current.scrollTo({ x: nextPage * width, animated: true });
      }
      setSliderState({ ...sliderState, currentPage: nextPage });
    } else {
      navigation.navigate(SCREEN_NAMES.login);
    }
  };

  const handleSkipButtonPress = () => {
    navigation.navigate(SCREEN_NAMES.login);
  };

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
      if (currentLanguage !== language) {
        dispatch(setHasSeenIntro(false));
      }
    } catch (error) {
      console.log("Error changing language:", error);
    }
  };

  const setSliderPage = (event: any) => {
    const { contentOffset } = event.nativeEvent;
    const newIndex = Math.ceil(contentOffset.x / width);
    if (newIndex !== sliderState.currentPage) {
      setSliderState({
        ...sliderState,
        currentPage: newIndex,
      });
    }
  };

  const renderSliderItem = (slide: any, index: any) => (
    <View key={slide.key} style={styles.slide}>
      <FastImage
        source={slide.image}
        style={styles.imageStyle}
        resizeMode={FastImage.resizeMode.cover}
      />
    </View>
  );

  const renderLanguageSelectModal = () => (
    <Modal
      animationType="slide"
      transparent={true}
      visible={isActionSheetOpen}
      onRequestClose={() => setIsActionSheetOpen(false)}
    >
      <TouchableWithoutFeedback onPress={() => setIsActionSheetOpen(false)}>
        <View style={styles.modalOverlay}>
          <TouchableWithoutFeedback>
            <View style={styles.bottomSheetMainView}>
              <View style={styles.titleContainer}>
                <Text style={styles.titleText}>
                  {Texts.Intro.ChooseLanguage}
                </Text>
                <Text style={styles.subText}>
                  {Texts.Intro.LanguageUpdateInfo}
                </Text>
              </View>
              {languageData?.map((language, index) => (
                <TouchableOpacity
                  key={index}
                  onPress={() => setTempSelectedLanguage(language.value)}
                  style={styles.languageButton}
                >
                  <View style={styles.languageOptionContainer}>
                    <View
                      style={[
                        styles.circleIndicator,
                        tempSelectedLanguage === language.value &&
                          styles.selectedCircle,
                      ]}
                    >
                      {tempSelectedLanguage === language.value && (
                        <TickMark color={appColor.white} />
                      )}
                    </View>
                    <View style={styles.languageOptionContainer}>
                      {language.value === "en" ? (
                        <EnglishIcon
                          width={24}
                          height={24}
                          style={styles.margin}
                        />
                      ) : (
                        <ArabicIcon
                          width={24}
                          height={24}
                          style={styles.margin}
                        />
                      )}
                    </View>
                    <Text style={styles.actionSheetItemText}>
                      {language.label}
                    </Text>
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
                  <Text style={styles.center}>{Texts.Intro.Confirm}</Text>
                </TouchableOpacity>
              </LinearGradient>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );

  const renderSlider = () => (
    <View style={styles.fixedSlider}>
      <View style={styles.paginationWrapper}>
        {slides.map((_, dotIndex) => {
          return (
            <View
              key={dotIndex}
              style={[
                styles.paginationDots,
                {
                  width: pageIndex === dotIndex ? normalize(35) : normalize(7),
                  backgroundColor:
                    pageIndex === dotIndex ? appColor.white : appColor.iconGrey,
                },
              ]}
            />
          );
        })}
      </View>
    </View>
  );

  const renderBottomButton = () => (
    <TouchableOpacity
      style={styles.buttonContainer}
      onPress={
        pageIndex === slides.length - 1
          ? handleNextButtonPress
          : handleSkipButtonPress
      }
    >
      <LinearGradient colors={appColor.gradient} style={styles.buttonGradient}>
        <Text style={styles.buttonText}>
          {pageIndex === slides?.length - 1
            ? t("Texts.Intro.GetStarted")
            : t("Texts.Intro.Skip")}
        </Text>
      </LinearGradient>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <StatusBar
        hidden={true}
        translucent={true}
        backgroundColor="transparent"
      />
      <ScrollView
        ref={scrollViewRef}
        style={styles.scrollView}
        horizontal={true}
        pagingEnabled={true}
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={setSliderPage}
        onScroll={setSliderPage}
        scrollEventThrottle={16}
      >
        {slides?.map((slide, index) => renderSliderItem(slide, index))}
      </ScrollView>
      {renderSlider()}
      {renderBottomButton()}
      {isActionSheetOpen && renderLanguageSelectModal()}
    </View>
  );
};

export default IntroScreen;
