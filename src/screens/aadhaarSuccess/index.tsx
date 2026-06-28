import React, { useEffect } from "react";
import { View, Text, Alert, BackHandler } from "react-native";
import FastImage from "react-native-fast-image";
import { Button, GradientText } from "../../components";
import { useTranslation } from "react-i18next";
import Icon from "react-native-vector-icons/MaterialIcons";
import { useDispatch } from "react-redux";
import RNExitApp from "react-native-exit-app";
import { setIsLoggedIn } from "../../redux/reducers/login";
import { SCREEN_NAMES } from "../../constants";
import { UserFrame } from "../../assets/svg";
import { appColor } from "../../constants/colors";
import { styles } from "./styles";
const AadhaarSuccess = ({ navigation, route }: any) => {
  const { existing_user, basicDetails, comingFrom, data } = route?.params;
  const { t } = useTranslation();
  const dispatch = useDispatch();
  useEffect(() => {
    const backAction = () => {
      Alert.alert("Hold on!", "Are you sure you want to exit the app?", [
        {
          text: "Cancel",
          onPress: () => null,
          style: "cancel",
        },
        { text: "YES", onPress: () => RNExitApp.exitApp() },
      ]);
      return true;
    };
    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      backAction
    );
    return () => backHandler.remove();
  }, []);
  const HandleProceed = () => {
    if (existing_user) {
      navigation.navigate(SCREEN_NAMES.mergeAccount, {
        basicDetails: basicDetails,
        comingFrom: comingFrom,
        data: data,
      });
    } else {
      dispatch(setIsLoggedIn(true));
      navigation.navigate(SCREEN_NAMES.home, { comingFrom: comingFrom });
    }
  };
  return (
    <View style={styles.container}>
      <View style={styles.userFrameContainer}>
        <UserFrame style={styles.userFrame} />
        <View style={styles.profileWrapper}>
          <FastImage
            source={{
              uri: data?.new_image || data?.user_data?.image,
            }}
            style={styles.image}
            resizeMode={FastImage.resizeMode.cover}
          />
          <View style={styles.circle}>
            <Icon name="check" size={20} color={appColor.white} />
          </View>
        </View>
      </View>

      <GradientText colors={appColor.gradientBtnColors} style={styles.title}>
        {t("Texts.AadhaarSuccess.VerifiedAadhaar")}
      </GradientText>
      <Text style={styles.subtitle}>
        {t("Texts.AadhaarSuccess.aadhaarVerificationMessage")}
      </Text>
      <Button
        style={styles.button}
        text={
          <View style={styles.buttonContent}>
            <Text style={styles.buttonText}>
              {t("Texts.AadhaarSuccess.Proceed")}
            </Text>
            <Icon
              name="arrow-forward"
              size={26}
              color={appColor.white}
              style={styles.icon}
            />
          </View>
        }
        onPress={HandleProceed}
      />
    </View>
  );
};
export default AadhaarSuccess;
