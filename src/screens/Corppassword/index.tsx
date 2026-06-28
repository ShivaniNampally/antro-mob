import React, { useEffect, useState } from "react";
import { BackHandler, Text, TouchableOpacity, View } from "react-native";
import { TextInput } from "react-native-paper";
import { Toast } from "native-base";
import { useTranslation } from "react-i18next";

import { BaseView, Button } from "../../components";
import { appColor } from "../../constants/colors";
import { SCREEN_NAMES } from "../../constants";
import { apiService } from "../../api/apiservice";
import { Config as Configuration } from "../../api/config";
import Icon from "react-native-vector-icons/FontAwesome5";
import { styles } from "./styles";
const CorpPassword = ({ navigation, route }: any) => {
  const { t } = useTranslation();
  const param_data = route?.params;
  const [password, setPassword] = useState("");
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isButtonLoader, isSetButtonLoader] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState("");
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
  const PasswordChangeHandler = (text: string) => {
    setPassword(text);
    setErrorMessage("");
  };
  const handleBackButton = () => {
    navigation.goBack();
  };
  const handleLogin = async () => {
    if (password !== "") {
      isSetButtonLoader(true);
      await apiService
        .post({
          endPoint: `${Configuration.BaseURL}${Configuration.EndPoints.CorpLoginPassword}`,
          withCredentials: false,
          payload: {
            email: param_data?.email,
            password: password,
          },
        })
        .then((response) => {
          isSetButtonLoader(false);
          if (response?.status == 200) {
            let basicDetails = {
              authenticationEntity: response?.data?.data?.id,
            };
            // navigation.navigate(SCREEN_NAMES.cameraScreen, {
            //   id: response?.data?.data?.id,
            //   corp_login: param_data?.corp_login,
            //   comingFrom: "corporate",
            //   basicDetails: basicDetails,
            // });

            // Both platforms: use native camera for face verification
            navigation.navigate(SCREEN_NAMES.cameraScreen, {
              basicDetails: basicDetails,
              comingFrom: "cameraNative", // Use native camera for both iOS and Android
            });
          }
        })
        .catch((error) => {
          isSetButtonLoader(false);
          if (error?.response?.status == 401) {
            setErrorMessage(error?.response?.data?.message);
          } else if (error?.response?.status == 400) {
            setErrorMessage(error?.response?.data?.message);
          } else {
            Toast.show({
              description: t("Texts.Common.ErrorMessage"),
            });
          }
        });
    }
  };

  return (
    <View style={styles.container}>
      <BaseView
        loader={false}
        title={t("Texts.CorpPassword.Password")}
        onBackButtonPress={handleBackButton}
      >
        <View style={styles.flex}>
          <View style={styles.inputContainer}>
            <TextInput
              mode="outlined"
              label={t("Texts.Settings.EnterPassword")}
              value={password}
              onChangeText={PasswordChangeHandler}
              maxLength={15}
              placeholderTextColor={appColor.placeHolder}
              outlineColor={appColor.placeHolder}
              activeOutlineColor={appColor.primary_new}
              style={styles.input}
              secureTextEntry={!isPasswordVisible}
              outlineStyle={styles.outlineStyle}
            />
            <TouchableOpacity
              style={styles.iconContainer}
              onPress={() => setIsPasswordVisible(!isPasswordVisible)}
            >
              <Icon
                name={isPasswordVisible ? "eye" : "eye-slash"}
                size={20}
                color={appColor.black}
              />
            </TouchableOpacity>
          </View>
          {errorMessage && <Text style={styles.errorText}>{errorMessage}</Text>}
          <Button
            text={t("Texts.Session.Login")}
            onPress={handleLogin}
            loader={isButtonLoader}
            disabled={password?.length === 0}
            style={[
              styles.button,
              password?.length === 0 && {
                backgroundColor: appColor.disableaGrey,
              },
            ]}
          />
        </View>
      </BaseView>
    </View>
  );
};

export default CorpPassword;
