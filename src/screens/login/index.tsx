import React, { useCallback, useEffect, useState } from "react";
import {
  View,
  Text,
  SafeAreaView,
  Alert,
  BackHandler,
  TouchableOpacity,
  Linking,
  Platform,
  Modal,
  NativeModules,
  NativeEventEmitter,
} from "react-native";
import { TextInput } from "react-native-paper";
import { Toast } from "native-base";
import RNExitApp from "react-native-exit-app";
import { useDispatch, useSelector } from "react-redux";
import Icon from "react-native-vector-icons/FontAwesome5";
import { useTranslation } from "react-i18next";
import {
  isLocationEnabled,
  promptForEnableLocationIfNeeded,
} from "react-native-android-location-enabler";
import { useFocusEffect } from "@react-navigation/native";
import { check, PERMISSIONS, request, RESULTS } from "react-native-permissions";

//local imports
import { Button, LoginBase } from "../../components";
import { SCREEN_NAMES } from "../../constants";
import { appStyles } from "../../styles";
import { styles as loginStyles, styles } from "./styles";
import { Config as Configuration } from "../../api/config";
import { appColor } from "../../constants/colors";
import { handleTokenExpiry } from "../../utils/functions";
import { apiService } from "../../api/apiservice";
import {
  setAccessToken,
  setIsLoggedIn,
  setRefreshToken,
  setUserData,
} from "../../redux/reducers/login";
import { Validations } from "../../utils/validation";
import {
  selectPermissions,
  setCameraPermission,
  setDeviceLocation,
  setLocationPermission,
} from "../../redux/reducers/permissions";
import { Location, Permission } from "../../assets/svg";
import { showSettingsAlert } from "../../utils/permissions";

const OverlayPermission = NativeModules.OverlayPermission;
const { IncomingCallModule } = NativeModules;
const incomingCallEmitter: NativeEventEmitter | null = IncomingCallModule
  ? new NativeEventEmitter(IncomingCallModule)
  : null;

const Login = ({ navigation, route }: any) => {
  const { t } = useTranslation();
  const { cameraPermission, locationPermission, deviceLocation } =
    useSelector(selectPermissions);
  const dispatch = useDispatch();
  const [loader, setLoader] = useState(false);
  const [loginInput, setLoginInput] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [btnDisabled, setBtnDisabled] = useState(true);
  const [dlink, setDlink] = useState("");
  const [password, setPassword] = useState("");
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [showModel, setShowModel] = useState(false);
  const [showLocationModal, setShowLocationModal] = useState(false);
  const [callerInfo, setCallerInfo] = useState({
    callerName: "",
    callerNumber: "",
  });
  const [modalVisible, setModalVisible] = useState(false);

  const checkOverlayPermission = async (): Promise<boolean> => {
    if (Platform.OS !== "android") return true;
    try {
      const granted = await OverlayPermission.canDrawOverlays();
      return granted === true;
    } catch (error) {
      console.error("Error checking overlay permission", error);
      return false;
    }
  };

  const requestOverlayPermission = async () => {
    if (Platform.OS !== "android") return;

    const hasPermission = await checkOverlayPermission();
    if (!hasPermission) {
      try {
        OverlayPermission.openOverlaySettings();
      } catch (error) {
        console.error("Error opening overlay settings", error);
        Linking.openSettings(); // fallback
      }
    }
  };

  // useEffect(() => {
  //   const requestPermission = async () => {
  //     const granted = await checkOverlayPermission();
  //     if (!granted) {
  //       await requestOverlayPermission();
  //     } else {
  //       // Show overlay modal now
  //       // setModalVisible(true);
  //     }
  //   };
  //   requestPermission();
  // }, []);

  useEffect(() => {
    if (!incomingCallEmitter) return;

    const subscription = incomingCallEmitter.addListener(
      "IncomingCallEvent",
      (data: any) => {
        setCallerInfo({
          callerName: data.callerName,
          callerNumber: data.callerNumber,
        });
        setModalVisible(true);
      }
    );

    return () => subscription.remove();
  }, []);

  useFocusEffect(
    useCallback(() => {
      checkPermissionsAsync();
    }, [cameraPermission, locationPermission, deviceLocation])
  );

  useEffect(() => {
    if (loginInput !== "") {
      if (
        /^\d+$/.test(loginInput) &&
        loginInput.length === 10 &&
        loginInput[0] !== "0"
      ) {
        setBtnDisabled(false);
      } else if (loginInput.includes("@")) {
        if (Validations.isValidEmail(loginInput)) {
          setBtnDisabled(false);
        } else {
          setBtnDisabled(true);
        }
      } else {
        if (loginInput?.length >= 4 && isUsernameValid() && password !== "") {
          setBtnDisabled(false);
        } else {
          setBtnDisabled(true);
        }
      }
    } else {
      setBtnDisabled(true);
    }

    return () => {};
  }, [loginInput, password]);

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
    const handlebackHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      backAction
    );

    return () => handlebackHandler.remove();
  }, []);

  useEffect(() => {
    if (route?.params?.isFrom == "deeplink") {
      setLoginInput(route?.params?.data?.email);
      getDLinkDetailsWithoutOTP();
      if (loginInput !== "") {
        setBtnDisabled(false);
      } else {
        setBtnDisabled(true);
      }
    }
    return () => {};
  }, [loginInput]);

  const btnContinueHandler = () => {
    if (loader) return;
    setLoader(true);
    const trimmedUsername = loginInput.trim();
    if (route?.params?.isFrom == "deeplink") {
      getDLinkDetails(route?.params?.link);
    } else {
      if (!trimmedUsername) {
        setErrorMessage("Enter your email or Phone number");
        setLoader(false);
        return;
      }
      if (Validations.isValidEmail(trimmedUsername)) {
        handleLoginAPI("email");
      } else if (isUsernameValid() && password !== "") {
        handleUsernameLoginAPI();
      } else if (Validations.validatePhoneNumber(trimmedUsername)) {
        handleLoginAPI("phone");
      } else {
        setErrorMessage("Invalid Input. Enter valid username/email/phone.");
        setLoader(false);
      }
    }
  };

  useEffect(() => {
    if (loginInput == "") {
      setPassword("");
    }
  }, [loginInput]);

  const emailHandler = (text: string) => {
    const isOnlyDigits = /^\d+$/.test(text);
    if (isOnlyDigits && text.length <= 10) {
      setLoginInput(text);
    } else if (/^[a-zA-Z0-9@._+-]*$/.test(text) && text.length <= 50) {
      setLoginInput(text);
    }
    setErrorMessage("");
  };

  const passwordHandler = (text: string) => setPassword(text);

  const isUsernameValid = () => /^[a-zA-Z0-9_]{2,30}$/.test(loginInput);
  const isOnlyDigits = (input: string) => /^\d+$/.test(input);

  const handleBackAction = () => {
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
  const checkPermissions = async () => {
    try {
      const cameraPermissionStatus = await check(
        Platform.OS === "ios"
          ? PERMISSIONS.IOS.CAMERA
          : PERMISSIONS.ANDROID.CAMERA
      );

      if (cameraPermissionStatus === RESULTS.GRANTED) {
        dispatch(setCameraPermission(true));
      } else if (cameraPermissionStatus === RESULTS.BLOCKED) {
        dispatch(setCameraPermission(false));
        showSettingsAlert("Camera");
      } else {
        const cameraRequestResult = await request(
          Platform.OS === "ios"
            ? PERMISSIONS.IOS.CAMERA
            : PERMISSIONS.ANDROID.CAMERA
        );

        if (cameraRequestResult === RESULTS.GRANTED) {
          dispatch(setCameraPermission(true));
        } else {
          dispatch(setCameraPermission(false));
        }
      }
      await requestLocationPermissions();
    } catch (error) {
      console.error("Error checking permissions:", error);
      Toast.show({
        description: "An error occurred while checking permissions.",
      });
    }
  };
  /**
   * ✅ Request Location Permissions (Handles iOS and Android properly)
   */
  const requestLocationPermissions = async () => {
    let locationPermission =
      Platform.OS === "ios"
        ? PERMISSIONS.IOS.LOCATION_WHEN_IN_USE
        : PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION;

    const locationPermissionStatus = await check(locationPermission);
    if (locationPermissionStatus === RESULTS.GRANTED) {
      dispatch(setLocationPermission(true));
      return;
    } else if (locationPermissionStatus === RESULTS.BLOCKED) {
      dispatch(setLocationPermission(false));
      showSettingsAlert("Location");
      return;
    }
    const locationRequestResult = await request(locationPermission);
    if (locationRequestResult === RESULTS.GRANTED) {
      dispatch(setLocationPermission(true));
      if (Platform.OS === "ios") {
        const alwaysPermissionStatus = await request(
          PERMISSIONS.IOS.LOCATION_ALWAYS
        );
        if (alwaysPermissionStatus === RESULTS.GRANTED) {
          dispatch(setLocationPermission(true));
        }
      }
    } else {
      dispatch(setLocationPermission(false));
      Toast.show({
        description:
          "Location permission denied. Please enable it from settings.",
      });
    }
  };
  /**
   * Request location enablement for both Android and iOS.
   */
  const checkIfLocationEnabled = async () => {
    try {
      if (Platform.OS === "android") {
        const checkEnabled = await isLocationEnabled();
        if (!checkEnabled) {
          const enableResult = await promptForEnableLocationIfNeeded();
          if (enableResult) {
            setShowLocationModal(false);
            dispatch(setDeviceLocation(true));
          } else {
            setShowLocationModal(true);
            dispatch(setDeviceLocation(false));
          }
        } else {
          setShowLocationModal(false);
        }
      }
    } catch (error) {
      setShowLocationModal(true);
    }
  };

  /**
   * ✅ Ensures all permissions are checked before proceeding.
   */
  const checkPermissionsAsync = async () => {
    await checkPermissions();
    await checkIfLocationEnabled();

    if (!cameraPermission || !locationPermission) {
      setShowModel(true);
    } else {
      setShowModel(false);
      if (deviceLocation) {
        setShowLocationModal(false);
      }
    }
  };
  const renderLocationPermissionModal = () => (
    <Modal
      transparent={true}
      animationType="fade"
      visible={showLocationModal}
      onRequestClose={() => {
        if (cameraPermission && locationPermission && deviceLocation) {
          setShowLocationModal(false);
        }
      }}
    >
      <View style={styles.modalContainer}>
        <View style={styles.modalContent}>
          <Location />
          <Text style={styles.modalTitle}>
            {t("Texts.Login.EnableLocation")}
          </Text>
          <Text style={styles.modalSubTitle}>
            {t("Texts.Login.EnableLocationDescription")}
          </Text>
          <Button
            text={t("Texts.Login.AllowPermission")}
            style={loginStyles.emailInput}
            onPress={async () => {
              const enableResult = await promptForEnableLocationIfNeeded();
              if (enableResult) {
                dispatch(setDeviceLocation(true));
              } else {
                dispatch(setDeviceLocation(false));
              }
              setTimeout(async () => {
                await checkIfLocationEnabled();
              }, 1000);
            }}
          />
        </View>
      </View>
    </Modal>
  );

  const renderCameraPermissionModal = () => {
    return (
      <Modal
        transparent={true}
        animationType="slide"
        visible={showModel}
        onRequestClose={() => {
          if (cameraPermission && locationPermission) {
            setShowModel(false);
          }
        }}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Permission />
            <Text style={styles.modalTitle}>
              {t("Texts.Login.AccessCameraAndLocation")}
            </Text>
            <Text style={styles.modalSubTitle}>
              {t("Texts.Login.AccessCameraAndLocationDescription")}
            </Text>
            <Button
              text={t("Texts.Login.Settings")}
              style={loginStyles.emailInput}
              onPress={async () => {
                await Linking.openSettings();
                setTimeout(async () => {
                  await checkPermissions();
                }, 1000);
              }}
            />
          </View>
        </View>
      </Modal>
    );
  };

  /**
   * API methods implementations
   */
  const getDLinkDetailsWithoutOTP = async (link?: any) => {
    await apiService
      .get({
        endPoint: `${Configuration.BaseURL}${Configuration.EndPoints.GetDynamicDataDetails}${link}`,
        withCredentials: false,
      })
      .then((response: any) => {
        setLoader(false);
        if (response.status === 200) {
          setDlink(link);
        } else {
          setLoader(false);
        }
      })
      .catch((error) => {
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

  const handleLoginAPI = async (type: any) => {
    let payload = {};
    if (type == "email") {
      payload = { email: loginInput };
    } else if (type == "phone") {
      payload = { phone_number: "+91" + loginInput };
    }
    await apiService
      .post({
        endPoint: Configuration.BaseURL + Configuration.EndPoints.Login,
        withCredentials: false,
        payload: payload,
      })
      .then(async (response: any) => {
        setLoader(false);
        if (response?.status === 200) {
          const accountExists = response?.data?.data?.account_exists;
          if (response?.data?.data?.initial_corporate_login) {
            navigation.navigate(SCREEN_NAMES.corpPassword, {
              email: loginInput,
              corp_login: true,
            });
          } else if (accountExists === undefined) {
            if (type === "email") {
              navigation.navigate(SCREEN_NAMES.otpScreen, {
                email: loginInput,
                type: type,
                accout_exist: true,
              });
            } else if (type === "phone") {
              navigation.navigate(SCREEN_NAMES.otpScreen, {
                email: "+91" + loginInput,
                type: type,
                accout_exist: true,
              });
            }
          } else if (accountExists === false) {
            await CreateAuthenticationEntity(loginInput, type);
          }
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
  };

  const getDLinkDetails = async (link?: any) => {
    await apiService
      .get({
        endPoint: `${Configuration.BaseURL}${Configuration.EndPoints.GetDynamicDataDetails}${link}/?send_otp=True`,
        withCredentials: false,
      })
      .then((response: any) => {
        setLoader(false);
        if (response.status === 200) {
          navigation.navigate(SCREEN_NAMES.dynamicOTPScreen, {
            link: route?.params?.link,
            data: route?.params?.data,
            isFrom: "deeplink",
          });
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
            description: t(" Texts.Common.ErrorMessage"),
          });
        }
      });
  };
  const handleUsernameLoginAPI = async () => {
    await apiService
      .post({
        endPoint:
          Configuration.BaseURL + Configuration.EndPoints.VerifyPassword,
        payload: { username: loginInput, password: password },
        withCredentials: false,
      })
      .then((response) => {
        setLoader(false);
        if (response?.status === 200) {
          dispatch(setAccessToken(response?.data?.data?.access));
          dispatch(setRefreshToken(response?.data?.data?.refresh));
          dispatch(setUserData(response?.data?.data?.user_data));
          dispatch(setIsLoggedIn(true));
          navigation.navigate(SCREEN_NAMES.home);
        } else {
          setLoader(false);
          Toast.show({
            description: "Unexpected response status: " + response.status,
          });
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
  };
  const CreateAuthenticationEntity = async (email: any, type: any) => {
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
        if (error?.response?.data?.message?.includes("already exists")) {
          msg = JSON.stringify(error?.response?.data?.message);
        } else {
          msg = JSON.stringify(error?.response?.data?.message);
        }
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
  };
  /**
   * UI methods implementations
   */
  const renderLabels = () => (
    <>
      <Text style={loginStyles.txtTitle}>{t("Texts.Login.HeaderTitle")}</Text>
      <Text style={loginStyles.secondaryLabel}>
        {t("Texts.Login.Subtitle")}
      </Text>
    </>
  );

  const renderInput = () => {
    return (
      <View style={appStyles.marginTop}>
        <TextInput
          mode="outlined"
          label={t("Texts.Login.Email")}
          value={loginInput}
          onChangeText={(text) => {
            emailHandler(text);
            setErrorMessage("");
          }}
          maxLength={loginInput && /^\d+$/.test(loginInput) ? 10 : 50}
          disabled={route?.params?.isFrom == "deeplink" ? true : false}
          placeholderTextColor={appColor.placeHolder}
          outlineColor={appColor.placeHolder}
          activeOutlineColor={appColor.primary_new}
          outlineStyle={loginStyles.emailInputMargin}
          style={loginStyles.emailInput}
        />
        {isUsernameValid() && !isOnlyDigits(loginInput) && (
          <View style={styles.inputRowContainer}>
            <TextInput
              mode="outlined"
              label={t("Texts.Login.Password")}
              value={password}
              onChangeText={(text) => {
                passwordHandler(text);
                setErrorMessage("");
              }}
              maxLength={15}
              secureTextEntry={!isPasswordVisible}
              placeholderTextColor={appColor.placeHolder}
              outlineColor={appColor.placeHolder}
              activeOutlineColor={appColor.primary_new}
              outlineStyle={loginStyles.emailInputMargin}
              style={loginStyles.emailInput}
            />
            <TouchableOpacity
              style={styles.iconWrapper}
              onPress={() => setIsPasswordVisible(!isPasswordVisible)}
            >
              <Icon
                name={isPasswordVisible ? "eye" : "eye-slash"}
                size={20}
                color={appColor.black}
              />
            </TouchableOpacity>
          </View>
          // {/* {password && !isPasswordValid() && (
          //   <Text style={loginStyles.errorMessage}>
          //     Password must be at least 8 characters long, include 1 uppercase
          //     letter, 1 number, and 1 special symbol.
          //   </Text>
          // )} */}
        )}
      </View>
    );
  };

  return (
    <SafeAreaView style={loginStyles.container}>
      <LoginBase
        loader={false}
        showBackButton={route?.params?.isFrom == "deeplink" ? false : true}
        backButtonPress={handleBackAction}
      >
        <View style={loginStyles.flex}>
          {renderLabels()}
          {renderInput()}

          <View style={loginStyles.inputTop}>
            <Button
              text={t("Texts.CreateProfile.Continue")}
              disabled={btnDisabled}
              onPress={btnContinueHandler}
              textStyle={loginStyles.signupLabel}
              style={loginStyles.emailInput}
              loader={loader}
            />
          </View>
        </View>
      </LoginBase>
      {renderCameraPermissionModal()}
      {renderLocationPermissionModal()}
    </SafeAreaView>
  );
};

export default Login;
