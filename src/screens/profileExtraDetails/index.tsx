import React, { useState } from "react";
import {
  SafeAreaView,
  View,
  ScrollView,
  KeyboardAvoidingView,
} from "react-native";
import { useFocusEffect } from "@react-navigation/core";
import { TextInput } from "react-native-paper";

import { Text, BaseView, Button } from "../../components";
import { styles } from "./styles";
import { Config } from "../../api/config";
import { apiService } from "../../api/apiservice";
import { handleTokenExpiry } from "../../utils/functions";
import { useTranslation } from "react-i18next";
import { appColor } from "../../constants/colors";
import { Toast } from "native-base";
import { SCREEN_NAMES } from "../../constants";
import { useDispatch } from "react-redux";
import { setActiveBottomTabIndex } from "../../redux/reducers/login";

const ProfileExtraDetails = ({ navigation, route }: any) => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const {
    profileInfo,
    from,
    comingFrom,
    dynamicFields = [],
  } = route?.params ?? {};
  const parsedDynamicFields = JSON.parse(dynamicFields || "[]");
  const [btnDisabled, setBtnDisabled] = useState(true);
  const [loader, setLoader] = useState(false);
  const formatValue = (type, value) => {
    if (value === "") return "";

    if (type === "integer") {
      return isNaN(parseInt(value, 10)) ? "" : parseInt(value, 10);
    }

    return value || "";
  };

  const [formData, setFormData] = useState(
    Object.fromEntries(
      parsedDynamicFields?.map((field) => [
        field?.key,
        formatValue(field?.type, field?.value),
      ])
    )
  );

  const handleInputChange = (key, value, type) => {
    const formattedValue =
      type === "integer" ? value?.replace(/[^0-9]/g, "") : value;
    setFormData((prev) => ({ ...prev, [key]: formattedValue }));
  };
  useFocusEffect(
    React.useCallback(() => {
      const areMandatoryFieldsFilled = parsedDynamicFields
        ?.filter((field) => !field?.optional)
        ?.every((field) => {
          const value = formData[field?.key];
          return typeof value === "string"
            ? value?.trim()?.length > 0
            : value !== 0;
        });

      setBtnDisabled(!areMandatoryFieldsFilled);
    }, [formData])
  );
  // ✅ Submit Function
  const btnContinueHandler = async () => {
    setLoader(true);
    const params = {
      ...profileInfo,
      alias_nn: profileInfo?.aliasName || "",
      about: profileInfo?.aboutMe ? profileInfo?.aboutMe : "",
      profile_data: formData,
      profile_created: true,
    };
    setLoader(false);
    await apiService
      .patch({
        endPoint: `${Config.BaseURL}${Config.EndPoints.CreateProfile}`,
        withCredentials: true,
        payload: params,
      })
      .then((response) => {
        setLoader(false);
        if (response?.status == 200) {
         
          navigation.navigate(SCREEN_NAMES.home);
          dispatch(setActiveBottomTabIndex(0));
          if (from == "Update") {
            Toast.show({
              description: "Profile updated successfully.",
            });
          } else {
            Toast.show({
              description: "Profile created successfully.",
            });
          }
        } else {
          setLoader(false);
        }
      })
      .catch((error: any) => {
        setLoader(false);
        if (error?.response?.status == 401) {
          handleTokenExpiry(navigation);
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
  const handleBackButton = () => {
    navigation.goBack();
  };
  const renderInputs = () =>
    parsedDynamicFields?.map((field) => (
      <TextInput
        key={field?.key}
        mode="outlined"
        label={field?.optional ? field?.name : `${field.name} *`}
        value={String(formData[field?.key] || "")}
        onChangeText={(text) =>
          handleInputChange(field?.key, text, field?.type)
        }
        maxLength={field?.type === "integer" ? 2 : 50}
        placeholderTextColor={appColor.placeHolder}
        outlineColor={appColor.placeHolder}
        activeOutlineColor={appColor.primary_new}
        outlineStyle={styles.outlineStyle}
        style={styles.textInput}
        keyboardType={field?.type === "integer" ? "number-pad" : "default"}
      />
    ));

  return (
    <SafeAreaView style={styles.safeAreaMain}>
      <BaseView
        loader={false}
        title={
          from === "Update"
            ? t("Texts.CreateProfile.EditProfile")
            : t("Texts.CreateProfile.CreateProfile")
        }
        onBackButtonPress={handleBackButton}
      >
        <KeyboardAvoidingView behavior="height" style={styles.container}>
          <ScrollView nestedScrollEnabled showsVerticalScrollIndicator={false}>
            <View style={styles.headerContainer}>
              <Text
                mt={18}
                fontWeight={"bold"}
                fontSize={26}
                textAlign={"center"}
              >
                {t("Texts.CreateBusiness.BusinessInfo")}
              </Text>
              <Text fontSize={14} color={"#71727A"} textAlign={"center"}>
                {t("Texts.CreateBusiness.ChooseInterest")}
              </Text>
            </View>

            {renderInputs()}
            <Button
              text={t("Texts.CreateProfile.Next")}
              style={styles.continueButtonMain}
              disabled={btnDisabled}
              onPress={btnContinueHandler}
              loader={loader}
            />
          </ScrollView>
        </KeyboardAvoidingView>
      </BaseView>
    </SafeAreaView>
  );
};

export default ProfileExtraDetails;
