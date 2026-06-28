import React, { useEffect, useState } from "react";
import { SafeAreaView, View, Text, TouchableOpacity } from "react-native";
import { TextInput } from "react-native-paper";
import loader from "../../components/loader";
import { useSelector } from "react-redux";
import { Toast } from "native-base";

import { Button, LoginBase } from "../../components";
import { SCREEN_NAMES } from "../../constants";
import Texts from "../../constants/texts";
import { Config as Configuration } from "../../api/config";
import { appColor } from "../../constants/colors";
import { handleTokenExpiry } from "../../utils/functions";
import { apiService } from "../../api/apiservice";
import { styles } from "./styles";
import { Validations } from "../../utils/validation";

const ForgotPassword = ({ navigation, route }: any) => {
  const { user_data } = useSelector((state: any) => state.login);
  const [inputText, setInputText] = useState("");
  const [btnDisabled, setBtnDisabled] = useState(true);

  useEffect(() => {
    if (
      inputText !== "" &&
      (Validations.isValidEmail(inputText) ||
        Validations.validatePhoneNumber(inputText))
    ) {
      setBtnDisabled(false);
    } else {
      setBtnDisabled(true);
    }
  }, [inputText]);

  const handleBackAction = () => {
    navigation.navigate(SCREEN_NAMES.login);
  };
  const inputTextHandler = (text: string) => {
    setInputText(text);
  };

  /**
   * API implmenetation methods
   */
  const handleResetLink = async () => {
    await apiService
      .post({
        endPoint:
          Configuration.BaseURL + Configuration.EndPoints.ForgotPassword,
        payload: { inputText: user_data.inputText },
      })
      .then((response) => {
        if (response.status === 200) navigation.navigate(SCREEN_NAMES.home);
      })
      .catch((error: any) => {
        if (error?.response?.status == 401) {
          handleTokenExpiry(navigation);
        } else if (error?.response?.status == 400) {
          Toast.show({
            description: JSON.stringify(error?.response?.data?.message),
          });
        } else {
          Toast.show({
            description: Texts.Common.ErrorMessage,
          });
        }
      });
  };

  /**
   * UI implmenetation methods
   */
  const renderInput = () => (
    <View style={styles.emailContainer}>
      <TextInput
        mode="outlined"
        label={Texts.Login.Email}
        value={inputText}
        onChangeText={(text) => {
          inputTextHandler(text);
        }}
        maxLength={50}
        disabled={route?.params?.isFrom == "deeplink" ? true : false}
        placeholderTextColor={appColor.placeHolder}
        outlineColor={appColor.placeHolder}
        activeOutlineColor={appColor.primary_new}
        outlineStyle={styles.emailInputMargin}
        style={styles.emailInput}
      />
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <LoginBase
        loader={loader}
        showBackButton={route?.params?.isFrom == "deeplink" ? false : true}
        backButtonPress={handleBackAction}
      >
        <View style={styles.content}>
          <Text style={styles.title}>{Texts.ForgotPassword.Title}</Text>
          <Text style={styles.subTitle}>{Texts.ForgotPassword.SubTitle}</Text>
          {renderInput()}
          <Button
            text={Texts.ForgotPassword.ButtonText}
            disabled={btnDisabled}
            onPress={handleResetLink}
          />
          <View style={styles.rememberContainer}>
            <Text style={styles.rememberText}>
              {Texts.ForgotPassword.RemainderText}
            </Text>
            <TouchableOpacity
              onPress={() => navigation.navigate(SCREEN_NAMES.login)}
            >
              <Text style={styles.loginText}>{Texts.ForgotUsername.LogIn}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </LoginBase>
    </SafeAreaView>
  );
};

export default ForgotPassword;
