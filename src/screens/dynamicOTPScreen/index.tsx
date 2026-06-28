import { Toast } from "native-base";
import React, { useEffect, useState } from "react";
import {
  SafeAreaView,
  TouchableOpacity,
  View,
  Text as Text1,
} from "react-native";
import { useDispatch } from "react-redux";
import OTPVerify from "react-native-otp-verify";

//local imports
import { Button, Text, LoginBase, Loader } from "../../components";
import { appColor } from "../../constants/colors";
import { SCREEN_NAMES } from "../../constants";
import { OTPTextInput } from "../../components/otpInput";
import { Config as Configuration } from "../../api/config";
import Texts from "../../constants/texts";
import { styles } from "./styles";
import { setAuthenticationEntity } from "../../redux/reducers/authentication";
import {
  handleTokenExpiry,
  maskEmailOrPhone,
} from "../../utils/functions";
import { apiService } from "../../api/apiservice";
import { DynamicOTPScreenProps } from "./IDynamicOTPInterface";

const DynamicOTPScreen: React.FC<DynamicOTPScreenProps> = ({
  navigation,
  route,
}) => {
  const { data } = route.params || {};
  const dispatch = useDispatch();

  const [loader, setLoader] = useState(false);
  const [OtpError, setOtpError] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [btnDisabled, setBtnDisabled] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [otpReset, setOtpReset] = useState(false);
  const [otpText, setOtpText] = useState("");

  useEffect(() => {
    OTPVerify.getOtp()
      .then((p) => OTPVerify.addListener(otpHandler))
      .catch((error) => console.log(error));

    return () => {
      OTPVerify.removeListener();
    };
  }, []);

  const otpHandler = (message: string) => {
    const otpMatch = message.match(/(\d{4})/);
    if (otpMatch && otpMatch[1]) {
      const otp = otpMatch[1];
      setOtpText(otp);
      Toast.show({ description: `OTP Received. Your OTP is ${otp}` });
    }
  };

  useEffect(() => {
    if (otpText.length > 3) {
      setBtnDisabled(false);
    } else {
      setBtnDisabled(true);
    }
    return () => {};
  }, [otpText]);

  const renderVerificationLabel = () => {
    return (
      "Enter the verification code we just sent on your email address & Phone number " +
      maskEmailOrPhone(data?.email, "email")
    );
  };

  const handleBackAction = () => {
    navigation.navigate(SCREEN_NAMES.login, { isFrom: "deeplink" });
  };

  const callResend = () => {
    setOtpReset(true);
    setOtpText("");
    setErrorMessage("");
    getDLinkDetails(route?.params?.link);
    setTimeout(() => setOtpReset(false), 100);
  };

  /**
   * API method implementations
   */
  const btnVerifyHandler = async () => {
    setIsLoading(true);
    let payLoad = {
      email: data?.email,
      type: "corporate",
      otp: otpText,
      organisation: data?.organisation,
    };
    await apiService
      .post({
        endPoint:
          Configuration.BaseURL + Configuration.EndPoints.VerifyAccountOTP,
        withCredentials: false,
        payload: payLoad,
      })
      .then((response: any) => {
        setIsLoading(false);
        if (response.status === 200) {
          setOtpError(false);
          setOtpText("");
          setIsLoading(false);
          dispatch(setAuthenticationEntity(response?.data?.data));
          navigation.navigate(SCREEN_NAMES.cameraScreen, {
            link: route?.params?.link,
            isDynamic: true,
            basicDetails: data,
            identificationDetails: response?.data?.data,
            comingFrom: "corporate",
            
          });
        } else {
          setOtpText("");
          setIsLoading(false);
        }
      })
      .catch((error) => {
        setOtpText("");
        setOtpError(true);
        setIsLoading(false);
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

  const getDLinkDetails = async (link?: string) => {
    setIsLoading(true);
    setOtpText("");
    await apiService
      .get({
        endPoint: `${Configuration.BaseURL}${Configuration.EndPoints.GetDynamicDataDetails}${link}/?send_otp=True`,
        withCredentials: false,
      })
      .then((response: any) => {
        setOtpError(false);
        setIsLoading(false);
        setOtpReset(false);
        if (response.status === 200) {
          setIsLoading(false);
        } else {
          setIsLoading(false);
        }
      })
      .catch((error) => {
        setIsLoading(false);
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

  const renderLabels = () => (
    <>
      <Text style={styles.txtTitle}>{Texts.AdditionalDetails.OTPTitle}</Text>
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
      />
      <View style={styles.resend}>
        <Text style={styles.receiveStyle}>
          {Texts.AdditionalDetails.ReceivedCode}
        </Text>
        <TouchableOpacity onPress={callResend}>
          <Text style={styles.resendLink}>
            {Texts.AdditionalDetails.Resend}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <LoginBase
        loader={loader}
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
                {Texts.AdditionalDetails.InvalidOTP}
              </Text>
            )}
            <Text>{errorMessage}</Text>
            <Button
              onPress={() => otpText?.length > 3 && btnVerifyHandler()}
              disabled={btnDisabled}
              text={"Verify"}
              style={styles.button}
            />
          </View>
          <Loader visible={isLoading} />
        </View>
      </LoginBase>
    </SafeAreaView>
  );
};

export default DynamicOTPScreen;
