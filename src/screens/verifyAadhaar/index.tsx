import React, { useEffect, useState } from "react";
import {
  View,
  Text as Text1,
  SafeAreaView,
  BackHandler,
  TouchableOpacity,
} from "react-native";
import { useDispatch } from "react-redux";
import OTPVerify from "react-native-otp-verify";
import { Toast } from "native-base";
import { useTranslation } from "react-i18next";
// Local imports
import { Button, Text, LoginBase, OTPTextInput } from "../../components";
import { appColor } from "../../constants/colors";
import { Config as Configuration } from "../../api/config";
import { styles } from "./styles";
import { SCREEN_NAMES } from "../../constants";
import {
  setAccessToken,
  setRefreshToken,
  setUserData,
} from "../../redux/reducers/login";
import { apiService } from "../../api/apiservice";
import { Lock } from "../../assets/svg";
const VerifyAadhaar = ({ navigation, route }: any) => {
  const { basicDetails, comingFrom, match, aadhaar_number, aadhaar } =
    route?.params;
  const dispatch = useDispatch();
  const { t } = useTranslation();
  const [loader, setLoader] = useState(false);
  const [OtpError, setOtpError] = useState(false);
  const [btnDisabled, setBtnDisabled] = useState(true);
  const [otpText, setOtpText] = useState<any>("");
  const [otpReset, setOtpReset] = useState(false);
  const [isResendDisabled, setResendDisabled] = useState(true);

  useEffect(() => {
    const resendTimer = setTimeout(() => {
      setResendDisabled(false);
    }, 120000); // 2 mins

    return () => {
      clearTimeout(resendTimer);
    };
  }, []);

  useEffect(() => {
    const backAction = () => {
      navigation.navigate(SCREEN_NAMES.aadhaar, {
        basicDetails: basicDetails,
        comingFrom: comingFrom,
        match: match,
        aadhaar_number: aadhaar_number,
      });
      return true;
    };
    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      backAction
    );
    return () => backHandler.remove();
  }, []);
  useEffect(() => {
    OTPVerify.getOtp()
      .then((p: any) => OTPVerify.addListener(otpHandler))
      .catch((error: any) => console.log(error));
    return () => {
      OTPVerify.removeListener();
    };
  }, []);
  const renderBottomParagraph = () => (
    <View style={styles.bottomParagraphContainer}>
      <Lock style={styles.iconStyle} />
      <Text style={styles.bottomParagraph}>
        {t("Texts.Aadhaar.AadhaarFooterNoteStart")}
        <Text style={styles.serviceProviderName}>
          {t("Texts.Aadhaar.Surepass")}
        </Text>
        {t("Texts.Aadhaar.AadhaarFooterNoteEnd")}
      </Text>
    </View>
  );
  const otpHandler = (message: string) => {
    const otpMatch = message.match(/(\d{4})/);
    if (otpMatch && otpMatch[1]) {
      const otp = otpMatch[1];
      setOtpText(otp);
      Toast.show({ description: `OTP Received. Your OTP is ${otp}` });
    }
  };
  useEffect(() => {
    setBtnDisabled(otpText?.length !== 6);
    return () => {};
  }, [otpText]);
  const handleBackAction = () => {
    navigation.goBack({
      basicDetails: basicDetails,
      comingFrom: comingFrom,
      match: match,
      aadhaar_number: aadhaar_number,
    });
  };
  const resendOtpHandler = async () => {
    setOtpText("");
    setResendDisabled(true);
    setOtpReset(true);
    setTimeout(() => {
      setResendDisabled(false);
    }, 120000);

    await apiService
      .post({
        endPoint: `${Configuration.BaseURL}${Configuration.EndPoints.GenerateAadhaarOtp}`,
        withCredentials: false,
        payload: {
          aadhaar_number: aadhaar,
          authentication_entity_id: basicDetails?.authenticationEntity,
        },
      })
      .then((response) => {
        if (response?.status === 200) {
          Toast.show({ description: "Otp sent succesfully" });
        }
      })
      .catch((error) => {
        console.log(error.response, "errorr");
        if (error?.response?.status == 401) {
          Toast.show({
            description: JSON.stringify(error?.response?.data?.message),
          });
        } else if (error?.response?.status == 400) {
          Toast.show({
            description: JSON.stringify(error?.response?.data?.message),
          });
        } else if (error?.response?.status == 503) {
          navigation.navigate(SCREEN_NAMES.aadhaar, {
            basicDetails: basicDetails,
            comingFrom: comingFrom,
            match: match,
            aadhaar_number: aadhaar_number,
            serverDown: true,
            otpExceed: false,
            otpExceedMsg: "",
          });
        } else if (error?.response?.status == 429) {
          navigation.navigate(SCREEN_NAMES.aadhaar, {
            basicDetails: basicDetails,
            comingFrom: comingFrom,
            match: match,
            aadhaar_number: aadhaar_number,
            serverDown: false,
            otpExceed: true,
            otpExceedMsg: "Too many requests",
          });
        } else {
          Toast.show({
            description: t("Texts.Common.ErrorMessage"),
          });
        }
        navigation.navigate(SCREEN_NAMES.aadhaar, {
          basicDetails: basicDetails,
          comingFrom: comingFrom,
          match: match,
          aadhaar_number: aadhaar_number,
          serverDown: false,
        });
      });
  };

  const btnVerifyHandler = async () => {
    setLoader(true);
    await apiService
      .post({
        endPoint: `${Configuration.BaseURL}${Configuration.EndPoints.VerifyAadhaarOtp}`,
        withCredentials: false,
        payload: {
          otp: otpText,
          authentication_entity_id: basicDetails?.authenticationEntity,
        },
      })
      .then((response) => {
        setLoader(false);
        if (response?.status == 200) {
          if (response?.data?.data?.existing_user) {
            navigation.navigate(SCREEN_NAMES.aadhaarSuccess, {
              basicDetails: basicDetails,
              existing_user: response?.data?.data?.existing_user,
              comingFrom: comingFrom,
              data: response?.data?.data,
            });
          } else {
            dispatch(setAccessToken(response?.data?.data?.auth_data?.access));
            dispatch(setRefreshToken(response?.data?.data?.auth_data?.refresh));
            dispatch(setUserData(response?.data?.data?.auth_data?.user_data));
            navigation.navigate(SCREEN_NAMES.aadhaarSuccess, {
              basicDetails: basicDetails,
              comingFrom: comingFrom,
              existing_user: response?.data?.data?.existing_user || false,
              data: response?.data?.data?.auth_data,
            });
          }
        }
      })
      .catch((error) => {
        setLoader(false);
        if (error?.response?.status == 401) {
          Toast.show({
            description: JSON.stringify(error?.response?.data?.message),
          });
        } else if (error?.response?.status == 400) {
          Toast.show({
            description: JSON.stringify(error?.response?.data?.message),
          });
        } else if (error?.response?.status == 503) {
          navigation.navigate(SCREEN_NAMES.aadhaar, {
            basicDetails: basicDetails,
            comingFrom: comingFrom,
            match: match,
            aadhaar_number: aadhaar_number,
            serverDown: true,
          });
        } else {
          Toast.show({
            description: t("Texts.Common.ErrorMessage"),
          });
        }
        navigation.navigate(SCREEN_NAMES.aadhaar, {
          basicDetails: basicDetails,
          comingFrom: comingFrom,
          match: match,
          aadhaar_number: aadhaar_number,
          serverDown: false,
        });
      });
  };
  const renderLabels = () => (
    <>
      <Text style={styles.txtTitle}>{t("Texts.VerifyAadhaar.OTPTitle")}</Text>
      <Text1 style={styles.subtitle}>
        {t("Texts.VerifyAadhaar.OTPSubTitle")}
      </Text1>
    </>
  );
  const renderOtpInputs = () => (
    <View style={styles.phoneVerifyTextContainer}>
      <OTPTextInput
        textInputStyle={styles.otpInput}
        inputCount={6}
        handleTextChange={(otp) => {
          setOtpText(otp);
          setOtpError(false);
        }}
        reset={otpReset}
        setReset={setOtpReset}
      />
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
            <Text1 style={styles.otpNotReceived}>
              {t("Texts.AdditionalDetails.ReceivedCode")}
            </Text1>
            <TouchableOpacity
              disabled={isResendDisabled}
              onPress={resendOtpHandler}
            >
              <Text
                style={[
                  styles.resendText,
                  isResendDisabled && styles.disabledResendText,
                ]}
              >
                {t("Texts.AdditionalDetails.Resend")}
              </Text>
            </TouchableOpacity>
            <Button
              onPress={() => otpText?.length > 5 && btnVerifyHandler()}
              disabled={btnDisabled}
              text={t("Texts.VerifyAadhaar.VerifyAadhaar")}
              style={styles.button}
              loader={loader}
            />
          </View>
        </View>
        <View style={styles.bottomContainer}>{renderBottomParagraph()}</View>
      </LoginBase>
    </SafeAreaView>
  );
};
export default VerifyAadhaar;
