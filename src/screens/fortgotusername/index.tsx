import React, { useEffect, useState } from "react";
import { SafeAreaView, View, Text, TouchableOpacity } from "react-native";
import { Button, LoginBase } from "../../components";
import loader from "../../components/loader";
import { SCREEN_NAMES } from "../../constants";
import { styles } from "./styles";
import { appColor } from "../../constants/colors";
import Texts from "../../constants/texts";
import { TextInput } from "react-native-paper";
import { Validations } from "../../utils/validation";

const ForgotUsername = ({ navigation, route }: any) => {
  const [email, setEmail] = useState("");
  const [btnDisabled, setBtnDisabled] = useState(true);
  useEffect(() => {
    if (
      email !== "" &&
      (Validations.isValidEmail(email) ||
        Validations.validatePhoneNumber(email))
    ) {
      setBtnDisabled(false);
    } else {
      setBtnDisabled(true);
    }
  }, [email]);
  const handleBackAction = () => {
    navigation.navigate(SCREEN_NAMES.login);
  };
  const emailHandler = (text: string) => {
    setEmail(text);
  };
  const renderInput = () => (
    <View style={styles.emailContainer}>
      <TextInput
        mode="outlined"
        label={Texts.Login.Email}
        value={email}
        onChangeText={(text) => {
          emailHandler(text);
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
          <Text style={styles.title}>{Texts.ForgotUsername.Title}</Text>
          <Text style={styles.subTitle}>{Texts.ForgotUsername.SubTitle}</Text>
          {renderInput()}
          <Button
            text={Texts.ForgotUsername.ButtonText}
            disabled={btnDisabled}
          />
          <View style={styles.rememberContainer}>
            <Text style={styles.rememberText}>
              {Texts.ForgotUsername.RemainderText}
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
export default ForgotUsername;
