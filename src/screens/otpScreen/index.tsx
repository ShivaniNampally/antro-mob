import React, { useEffect, useState } from "react";
import {
  TouchableOpacity,
  View,
  Text as Text1,
  SafeAreaView,
  BackHandler,
  Keyboard,
  Platform,
} from "react-native";
import { useDispatch } from "react-redux";
import axios from "axios";
import { Toast } from "native-base";
import RNOtpVerify from "react-native-otp-verify";
import { useTranslation } from "react-i18next";

// Local imports
import { appColor } from "../../constants/colors";
import { Config as Configuration } from "../../api/config";
import { styles } from "./styles";
import { SCREEN_NAMES } from "../../constants";
import { maskEmailOrPhone } from "../../utils/functions";
import {
  setAccessToken,
  setIsLoggedIn,
  setRefreshToken,
  setUserData,
} from "../../redux/reducers/login";
import { apiService } from "../../api/apiservice";
import { OTPScreenProps } from "./IOTPInterface";
import Text from "../../components/text";
import Button from "../../components/button";
import LoginBase from "../../components/common/loginbase";
import { OTPTextInput } from "../../components";

const OTPScreen: React.FC<OTPScreenProps> = ({ navigation, route }) => {
  const { email, type, accout_exist, authentication_id, basicDetails } =
    route?.params || {};
  const dispatch = useDispatch();
  const { t } = useTranslation();
  const [authenticationId, setauthenticationId] = useState(authentication_id);
  const [updatedBasicDetails, setUpdatedBasicDetails] = useState(basicDetails);

  const [loader, setLoader] = useState(false);
  const [OtpError, setOtpError] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [btnDisabled, setBtnDisabled] = useState(true);
  const [otpText, setOtpText] = useState<any>("");
  const [otpReset, setOtpReset] = useState(false);
  const [isResendButtonDisabled, setIsResendButtonDisabled] = useState(false);

  useEffect(() => {
    const backAction = () => {
      navigation.navigate(SCREEN_NAMES.login);
      return true;
    };
    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      backAction
    );
    return () => backHandler.remove();
  }, []);
  useEffect(() => {
    startOtpListening();
    return () => {
      RNOtpVerify.removeListener();
    };
  }, [isResendButtonDisabled]);
  const startOtpListening = () => {
    RNOtpVerify.getOtp()
      .then(() => {
        RNOtpVerify.addListener(otpHandler);
      })
      .catch((err) => console.log(err));
  };

  const otpHandler = (message: string) => {
    try {
      const otpMatch = /(\d{4})/g.exec(message);
      if (otpMatch && otpMatch[1]) {
        const otp = otpMatch[1];
        setOtpText(otp);
        Keyboard.dismiss();
        RNOtpVerify.removeListener();
      } else {
        console.error("No valid OTP found in the message");
      }
    } catch (error) {
      console.error("Error extracting OTP:", error);
    }
  };

  useEffect(() => {
    setBtnDisabled(otpText.length !== 4);
    return () => {};
  }, [otpText]);

  const handleBackAction = () => {
    navigation.navigate(SCREEN_NAMES.login);
  };

  const callResendAction = () => {
    Toast.show({ description: "Otp sent succesfully" });
    setIsResendButtonDisabled(true);
    setOtpReset(true);
    setOtpText("");
    setOtpError(false);
    setErrorMessage("");
    handleResendOTP();
    setTimeout(() => setOtpReset(false), 100);
    setTimeout(() => {
      setIsResendButtonDisabled(false);
    }, 30000);
  };

  const renderVerificationLabel = () => {
    let typeLbl = "";
    if (type == "email") typeLbl = "";
    return (
      t("Texts.AdditionalDetails.OTPLabels") +
      type +
      " " +
      maskEmailOrPhone(email, type)
    );
  };

  const btnVerifyHandler = async () => {
    setLoader(true);
    if (accout_exist) {
      let payLoad = {};
      if (type == "email")
        payLoad = {
          email: email,
          type: "login_email",
          otp: Number(otpText),
        };
      if (type == "phone")
        payLoad = {
          phone_number: email,
          type: "phone",
          otp: Number(otpText),
        };
      await apiService
        .post({
          endPoint: `${Configuration.BaseURL}${Configuration.EndPoints.CheckUserOTP}`,
          withCredentials: false,
          payload: payLoad,
        })
        .then((response: any) => {
          setLoader(false);
          if (response.status === 200) {
            setOtpError(false);
            setOtpText("");
            uploadLoginProcessImage(email, type);
          } else {
            setOtpText("");
          }
        })
        .catch((error) => {
          setLoader(false);
          setOtpReset(true);
          setOtpText("");
          setOtpError(true);
          if (error?.response?.status == 401) {
            Toast.show({
              description: JSON.stringify(error?.response?.data?.message),
            });
          } else if (error?.response?.status == 400) {
            // Toast.show({
            //   description: JSON.stringify(error?.response?.data?.message),
            // });
          } else {
            Toast.show({
              description: t("Texts.Common.ErrorMessage"),
            });
          }
        });
    } else {
      let payload = {};
      if (type == "email")
        payload = {
          otp: Number(otpText),
          type: "email",
          authentication_id: authenticationId,
        };
      if (type == "phone")
        payload = {
          otp: Number(otpText),
          type: "phone",
          authentication_id: authenticationId,
        };
      await apiService
        .post({
          endPoint: `${Configuration.BaseURL}${Configuration.EndPoints.AuthenticationVerifyOTP}`,
          withCredentials: false,
          payload: payload,
        })
        .then(async (response) => {
          setLoader(false);
          if (response?.status == 200) {
            const updatedDetails = {
              ...updatedBasicDetails,
              authenticationEntity: authenticationId,
            };
            setUpdatedBasicDetails(updatedDetails);

            // Both platforms: use native camera for face verification
            navigation.navigate(SCREEN_NAMES.cameraScreen, {
              basicDetails: updatedDetails,
              comingFrom: "cameraNative", // Use native camera for both iOS and Android
            });
          }
        })
        .catch((err) => {
          setLoader(false);
          setOtpError(true);
          setOtpText("");
          setOtpReset(true);
        })
        .finally(() => {
          setLoader(false);
        });
    }
  };

  const handleResendOTP = async () => {
    if (accout_exist === false) {
      let payload = {};
      if (type == "email") {
        payload = { email: email };
      } else if (type == "phone") {
        payload = { phone_number: email };
      }
      await apiService
        .post({
          endPoint: `${Configuration.BaseURL}${Configuration.EndPoints.CreateAuthenticationEntity}`,
          withCredentials: false,
          payload: payload,
        })
        .then((response: any) => {
          setLoader(false);
          if (response?.status === 201) {
            setauthenticationId(response?.data?.data?.id);
          } else {
            setLoader(false);
          }
        })
        .catch((error: any) => {
          setLoader(false);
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
    } else {
      let payload = {};
      if (type == "email") {
        payload = { email: email };
      } else if (type == "phone") {
        payload = { phone_number: email };
      }
      await apiService
        .post({
          endPoint: `${Configuration.BaseURL}${Configuration.EndPoints.Login}`,
          withCredentials: false,
          payload: payload,
        })
        .then((response: any) => {
          setLoader(false);
          if (response.status === 200) {
          } else {
            setLoader(false);
          }
        })
        .catch((error: any) => {
          setLoader(false);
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
    }
  };

  const uploadLoginProcessImage = async (
    email: string | undefined,
    type: string | undefined
  ) => {
    const formData = new FormData();
    if (type == "email") {
      formData.append("email", email || "");
    } else if (type == "phone") {
      formData.append("phone_number", email || "");
    }
    formData.append("otp", Number(otpText));
    await axios({
      url: `${Configuration.BaseURL}${Configuration.EndPoints.LoginOTPNewMethod}`,
      method: "POST",
      data: formData,
      headers: {
        Accept: "application/json",
        "Content-Type": "multipart/form-data",
        "cache-control": "no-cache",
      },
      transformRequest: (data, headers) => {
        return formData;
      },
    })
      .then((response: any) => {
        setLoader(false);
        if (response?.status == 200) {
          dispatch(setAccessToken(response?.data?.data?.access));
          dispatch(setRefreshToken(response?.data?.data?.refresh));
          dispatch(setUserData(response?.data?.data?.user_data));
          dispatch(setIsLoggedIn(true));
          navigation.navigate(SCREEN_NAMES.home, { comingFrom: "otpScreen" });
        } else if (response?.status == 400) {
          Toast.show({
            description: response?.data?.data?.message,
          });
        } else {
          setLoader(false);
        }
      })
      .catch((error) => {
        setLoader(false);
        if (error?.response?.status == 401) {
          Toast.show({
            description: JSON.stringify(error?.response?.data?.errors),
          });
        } else if (error?.response?.status == 400) {
          Toast.show({
            description: JSON.stringify(error?.response?.data?.errors),
          });
        } else {
          Toast.show({
            description: t("Texts.Common.ErrorMessage"),
          });
        }
      })
      .finally(() => {
        setLoader(false);
      });
  };

  const renderLabels = () => (
    <>
      <Text style={styles.txtTitle}>
        {t("Texts.AdditionalDetails.OTPTitle")}
      </Text>
      <Text1 style={styles.subtitle}>{renderVerificationLabel()}</Text1>
    </>
  );

  const renderOtpInputs = () => (
    <View style={styles.phoneVerifyTextContainer}>
      <OTPTextInput
        textInputStyle={styles.otpInput}
        inputCount={4}
        handleTextChange={(otp) => {
          setOtpText(otp);
          setOtpError(false);
        }}
        reset={otpReset}
        setReset={setOtpReset}
        otpValue={otpText}
      />
      <View style={styles.resend}>
        <Text style={styles.receiveStyle}>
          {t("Texts.AdditionalDetails.ReceivedCode")}
        </Text>
        <TouchableOpacity
          onPress={callResendAction}
          disabled={isResendButtonDisabled}
        >
          <Text
            style={[
              styles.resendLink,
              isResendButtonDisabled && styles.disabledResendLink,
            ]}
          >
            {t("Texts.AdditionalDetails.Resend")}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <LoginBase
        loader={false}
        backButtonPress={handleBackAction}
        showBackButton
      >
        <View style={styles.innerContainer}>
          {renderLabels()}
          <View style={styles.phoneVerifyContainer}>
            {renderOtpInputs()}
            {OtpError && (
              <Text
                color={appColor.red}
                fontWeight={"regular"}
                fontSize={"13"}
                mt={"1"}
              >
                {t("Texts.AdditionalDetails.InvalidOTP")}
              </Text>
            )}
            <Text>{errorMessage}</Text>
            <Button
              onPress={() => otpText?.length > 3 && btnVerifyHandler()}
              disabled={btnDisabled}
              text={t("Texts.AdditionalDetails.Verify")}
              style={styles.button}
              loader={loader}
            />
          </View>
        </View>
      </LoginBase>
    </SafeAreaView>
  );
};

export default OTPScreen;
