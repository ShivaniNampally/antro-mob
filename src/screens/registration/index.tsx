import React, { useEffect, useState } from "react";
import { Toast } from "native-base";
import { BackHandler, SafeAreaView, ScrollView, View } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { TextInput } from "react-native-paper";
import { useTranslation } from "react-i18next";
//local imports
import { Button, Text, LoginBase } from "../../components";
import { appColor } from "../../constants/colors";
import { SCREEN_NAMES } from "../../constants";
import styles from "../viewProfile/styles";
import { styles as loginStyles } from "../login/styles";
import { Config as Configuration } from "../../api/config";
import { normalize } from "../../utils/normalize";
import { Validations } from "../../utils/validation";
import { apiService } from "../../api/apiservice";
import { handleTokenExpiry } from "../../utils/functions";

const Registration = ({ navigation, route }: any) => {
  const { t } = useTranslation();
  const { type, email, first_name, last_name } = route?.params;

  const [loader, setLoader] = useState(false);
  const [firstName, setFirstName] = useState(first_name || "");
  const [lastName, setLastName] = useState(last_name || "");

  const [btnDisabled, setBtnDisabled] = useState(true);
  useEffect(() => {
    const backAction = () => {
      navigation.goBack();
      return true;
    };
    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      backAction
    );
    return () => backHandler.remove();
  }, []);
  useFocusEffect(
    React.useCallback(() => {
      if (
        firstName !== "" &&
        Validations.isValidName(firstName) &&
        lastName !== "" &&
        Validations.isValidName(lastName)
      ) {
        setBtnDisabled(false);
      } else {
        setBtnDisabled(true);
      }
    }, [firstName, lastName])
  );

  const firstNameHandler = (text: string) => {
    const formattedInput = text?.replace(/[^a-zA-Z\s]/g, "");
    setFirstName(formattedInput);
  };
  const lastNameHandler = (text: string) => {
    const formattedInput = text?.trim().replace(/[^a-zA-Z]/g, "");
    setLastName(formattedInput);
  };

  const handleBackAction = () => {
    navigation.goBack();
  };

  /**
   * API Calling methods
   */
  const btnContinueHandler = async () => {
    setLoader(true);
    let payload = {};
    if (type == "email") {
      payload = { email: email };
    } else if (type == "phone") {
      payload = { phone_number: "+91" + email };
    }
    await apiService
      .post({
        endPoint: `${Configuration.BaseURL}${Configuration.EndPoints.CreateAuthenticationEntity}`,
        withCredentials: false,
        payload: payload,
      })
      .then((response) => {
        if (response?.status == 201) {
          let basicDetails = {
            first_name: firstName,
            last_name: lastName,
            type: type,
            email: email,
            authenticationEntity: response?.data?.data?.id,
          };
          navigation.navigate(SCREEN_NAMES.otpScreen, {
            email: email,
            type: type,
            accout_exist: false,
            authentication_id: response?.data?.data?.id,
            basicDetails: basicDetails,
          });
          setLoader(false);
        }
      })
      .catch((error: any) => {
        let msg = "";
        if (error?.response?.data?.error?.includes("already exists")) {
          msg = JSON.stringify(error?.response?.data?.error) + " Please Login!";
        } else {
          msg = JSON.stringify(error?.response?.data?.error);
        }
        Toast.show({
          description: msg,
        });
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

  /**
   * UI methods implementations.
   */
  const renderFirstName = () => (
    <TextInput
      mode="outlined"
      label={t("Texts.Registration.FirstName")}
      value={firstName}
      onChangeText={(text) => {
        firstNameHandler(text);
      }}
      maxLength={30}
      placeholderTextColor={appColor.placeHolder}
      outlineColor={appColor.placeHolder}
      activeOutlineColor={appColor.primary_new}
      outlineStyle={loginStyles.emailInputMgn}
    />
  );

  const renderLastName = () => (
    <View style={styles.inputPadding}>
      <TextInput
        mode="outlined"
        label={t("Texts.Registration.LastName")}
        value={lastName}
        onChangeText={(text) => {
          lastNameHandler(text);
        }}
        maxLength={30}
        placeholderTextColor={appColor.placeHolder}
        outlineColor={appColor.placeHolder}
        activeOutlineColor={appColor.primary_new}
        outlineStyle={loginStyles.emailInputMgn}
      />
    </View>
  );

  const renderPhoneInput = () => (
    <View style={styles.inputPadding}>
      <TextInput
        mode="outlined"
        label={t("Texts.Login.Email")}
        value={email}
        maxLength={50}
        disabled={route?.params?.isFrom == "deeplink" ? true : false}
        placeholderTextColor={appColor.placeHolder}
        outlineColor={appColor.placeHolder}
        activeOutlineColor={appColor.primary_new}
        outlineStyle={loginStyles.emailInputMargin}
        style={loginStyles.emailInput}
        editable={false}
      />
    </View>
  );

  const renderLabels = () => (
    <View style={{ marginBottom: normalize(20) }}>
      <Text style={loginStyles.txtTitle}>{t("Texts.Registration.Title")}</Text>
      <Text style={loginStyles.secondaryLabel}>
        {t("Texts.Registration.Tellus")}
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <LoginBase
        loader={false}
        backButtonPress={handleBackAction}
        showBackButton
      >
        <ScrollView
          contentContainerStyle={loginStyles.scroll}
          nestedScrollEnabled
        >
          {renderLabels()}
          {renderFirstName()}
          {renderLastName()}
          {renderPhoneInput()}

          <View style={{ height: normalize(20) }} />
          <Button
            onPress={btnContinueHandler}
            disabled={btnDisabled}
            text={t("Texts.CreateProfile.Continue")}
            loader={loader}
          />
        </ScrollView>
      </LoginBase>
    </SafeAreaView>
  );
};

export default Registration;
