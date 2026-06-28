import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Image,
  BackHandler,
} from "react-native";
import { useTranslation } from "react-i18next";
import FastImage from "react-native-fast-image";
import LinearGradient from "react-native-linear-gradient";
import { Toast } from "native-base";
import { useDispatch } from "react-redux";
import { MergeIcon, Pencil, SearchFrame, Userverified } from "../../assets/svg";
import { appColor } from "../../constants/colors";
import { ActionSheet, Button } from "../../components";
import { styles } from "./styles";
import { apiService } from "../../api/apiservice";
import { Config as Configuration } from "../../api/config";
import {
  setAccessToken,
  setIsLoggedIn,
  setRefreshToken,
  setUserData,
} from "../../redux/reducers/login";
import { SCREEN_NAMES } from "../../constants";
const MergeAccount = ({ route, navigation }: any) => {
  const dispatch = useDispatch();
  const { basicDetails, comingFrom, data } = route?.params;
  const { t } = useTranslation();
  const [isCircleSelected, setIsCircleSelected] = useState("yes");
  const [isActionSheetOpen, setIsActionSheetOpen] = useState(false);
  const [isProfileCreationSheetOpen, setIsProfileCreationSheetOpen] =
    useState(false);
  useEffect(() => {
    const backAction = () => {
      return true;
    };
    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      backAction
    );
    return () => backHandler.remove();
  }, []);
  const toggleCircleSelection = (selection: React.SetStateAction<string>) => {
    setIsCircleSelected(selection);
  };
  const handleConfirmPress = () => {
    if (isCircleSelected === "yes") {
      setIsActionSheetOpen(true);
    } else if (isCircleSelected === "no") {
      setIsProfileCreationSheetOpen(true);
    }
  };
  const handleProfileCreationPress = async () => {
    await apiService
      .post({
        endPoint: `${Configuration.BaseURL}${Configuration.EndPoints.MergeAadhaar}`,
        withCredentials: false,
        payload: {
          authentication_entity_id: basicDetails?.authenticationEntity,
          merge_choice: isCircleSelected == "yes" ? true : false,
        },
      })
      .then((response) => {
        if (response?.status == 200) {
          dispatch(setAccessToken(response?.data?.data?.auth_data?.access));
          dispatch(setRefreshToken(response?.data?.data?.auth_data?.refresh));
          dispatch(setUserData(response?.data?.data?.auth_data?.user_data));
          dispatch(setIsLoggedIn(true));
          navigation.navigate(SCREEN_NAMES.home, { comingFrom: comingFrom });
        }
      })
      .catch((error) => {
        if (error?.response?.status == 401) {
          Toast.show({
            description: JSON.stringify(error?.response?.data?.message),
          });
        } else if (error?.response?.status == 400) {
          Toast.show({
            description: JSON.stringify(error?.response?.data?.message),
          });
        } else {
          Toast.show({
            description: t("Texts.Common.ErrorMessage"),
          });
        }
      });
  };
  return (
    <View style={styles.container}>
      <View style={styles.headerContainer}>
        <View style={styles.headerRow}>
          <SearchFrame />
          <Text style={styles.headerText}>
            {t("Texts.MergeAccount.HeaderTitle")}
          </Text>
        </View>
        <Text style={styles.headerSubtitleText}>
          {t("Texts.MergeAccount.HeaderSubTitle")}
        </Text>
      </View>
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <Text style={styles.existingAccountText}>
          {t("Texts.MergeAccount.ExistingAccount")}
        </Text>
        <View style={styles.accountContainer}>
          <View style={styles.mainAccountRow}>
            <Image
              source={{ uri: data?.user_data?.image }}
              style={styles.accountImage}
            />
            <View style={styles.profileInfoContainer}>
              <Text
                style={styles.accountAliasText}
                numberOfLines={1}
                ellipsizeMode="tail"
              >
                {data?.user_data?.full_name}
              </Text>
              <Text
                style={styles.accountEmailText}
                numberOfLines={1}
                ellipsizeMode="tail"
              >
                {data?.user_data?.email
                  ? data?.user_data?.email
                  : data?.user_data?.phone_number}
              </Text>
            </View>
            <Userverified style={styles.userVerifiedIcon} />
          </View>
          <View style={styles.linkedEmailsContainer}>
            <Text style={styles.linkedAccountsLabel}>
              {t("Texts.MergeAccount.LinkedAccount")}
            </Text>
            {data?.profile_data?.map((profile, index) => (
              <View key={index} style={styles.linkedEmailRow}>
                <View style={styles.linkedEmailRowInner}>
                  <FastImage
                    source={{ uri: profile?.image }}
                    style={styles.profileImage}
                  />
                  <View style={styles.profileInfoContainer}>
                    <Text
                      style={styles.accountAliasText}
                      numberOfLines={1}
                      ellipsizeMode="tail"
                    >
                      {profile?.alias_nn
                        ? profile?.alias_nn
                        : profile?.full_name}
                    </Text>
                    <Text
                      style={styles.accountEmailText}
                      numberOfLines={1}
                      ellipsizeMode="tail"
                    >
                      {profile?.email ? profile?.email : profile?.phone_number}
                    </Text>
                  </View>
                </View>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
      <View style={styles.selectionContainer}>
        <Text style={styles.selectionText}>
          {t("Texts.MergeAccount.MergeExistAccount")}
        </Text>
        <View style={styles.optionContainer}>
          <TouchableOpacity
            onPress={() => toggleCircleSelection("yes")}
            style={styles.touchableOption}
            activeOpacity={0.7}
          >
            <View style={styles.circleContainer}>
              {isCircleSelected === "yes" ? (
                <LinearGradient
                  colors={appColor.gradientBtnColors}
                  style={styles.gradientCircle}
                >
                  <View style={styles.whiteCenterCircle} />
                </LinearGradient>
              ) : (
                <View style={styles.circle} />
              )}
            </View>
            <Text style={styles.optionText}>
              {t("Texts.MergeAccount.YesMergeAccount")}
            </Text>
          </TouchableOpacity>
        </View>
        <View style={styles.optionContainer}>
          <TouchableOpacity
            style={styles.touchableOption}
            onPress={() => toggleCircleSelection("no")}
            activeOpacity={0.7}
          >
            <View style={styles.circleContainer}>
              {isCircleSelected === "no" ? (
                <LinearGradient
                  colors={appColor.gradientBtnColors}
                  style={styles.gradientCircle}
                >
                  <View style={styles.whiteCenterCircle} />
                </LinearGradient>
              ) : (
                <View style={styles.circle} />
              )}
            </View>
            <Text style={styles.optionText}>
              {t("Texts.MergeAccount.NoMergeAccount")}
            </Text>
          </TouchableOpacity>
        </View>

        <Button
          text={t("Texts.Intro.Confirm")}
          style={styles.confirmButton}
          onPress={handleConfirmPress}
        />
        <ActionSheet
          isOpen={isActionSheetOpen}
          onClose={() => setIsActionSheetOpen(false)}
          hideDragIndicator
        >
          <View style={styles.modalContent}>
            <MergeIcon />
            <Text style={styles.modalTitle}>
              {t("Texts.MergeAccount.ConfirmMergeTitle")}
            </Text>
            <Text style={styles.modalText}>
              {t("Texts.MergeAccount.ConfirmMergeSubTitle")}
            </Text>
            <Button
              text={t("Texts.MergeAccount.ConfirmMerge")}
              style={styles.confirmButton}
              onPress={handleProfileCreationPress}
            />
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => setIsActionSheetOpen(false)}
            >
              <Text style={styles.buttonText}>
                {t("Texts.Settings.Cancel")}
              </Text>
            </TouchableOpacity>
          </View>
        </ActionSheet>
        <ActionSheet
          isOpen={isProfileCreationSheetOpen}
          onClose={() => setIsProfileCreationSheetOpen(false)}
          hideDragIndicator
        >
          <View style={styles.modalContent}>
            <Pencil />
            <Text style={styles.modalTitle}>
              {t("Texts.MergeAccount.CreateProfileTitle")}
            </Text>
            <Text style={styles.modalText}>
              {t("Texts.MergeAccount.CreateProfileSubTitle")}
            </Text>
            <Button
              text={t("Texts.MergeAccount.ContinueProfile")}
              style={styles.confirmButton}
              onPress={handleProfileCreationPress}
            />
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => setIsProfileCreationSheetOpen(false)}
            >
              <Text style={styles.buttonText}>
                {t("Texts.Settings.Cancel")}
              </Text>
            </TouchableOpacity>
          </View>
        </ActionSheet>
      </View>
    </View>
  );
};
export default MergeAccount;
