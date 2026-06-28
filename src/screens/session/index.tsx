import React, {
  FunctionComponent,
  useCallback,
  useEffect,
  useState,
} from "react";
import {
  View,
  Text,
  TouchableOpacity,
  SafeAreaView,
  TextInput,
  Modal,
  StatusBar,
  BackHandler,
  Alert,
  Platform,
} from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { Toast } from "native-base";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import RNExitApp from "react-native-exit-app";
import FastImage from "react-native-fast-image";
import { useTranslation } from "react-i18next";
import axios from "axios";
import Icon from "react-native-vector-icons/FontAwesome5";

import { appColor } from "../../constants/colors";
import Button from "../../components/button";
import { styles } from "./styles";
import { handleTokenExpiry, resetNavigationFlow } from "../../utils/functions";
import { SCREEN_NAMES } from "../../constants";
import { apiService } from "../../api/apiservice";
import { Config, Config as Configuration } from "../../api/config";
import {
  setAccessToken,
  setIsLoggedIn,
  setIsUserLoggedOut,
  setRefreshToken,
  setUserData,
  updateUserDataField,
} from "../../redux/reducers/login";
import NumberPad from "../../components/numberPad";
import { Close_New, ComingSoon, Logout, UserIcon } from "../../assets/svg";
import { sessionOptions } from "../../constants/constants";
import { ActionSheet } from "../../components";
import { selectPermissions } from "../../redux/reducers/permissions";
import {
  BiometryTypes,
  ReactNativeBiometricsLegacy,
} from "react-native-biometrics";
import DeviceInfo from "react-native-device-info";
import { store } from "../../redux/store";
import Texts from "../../constants/texts";

const SessionScreen: FunctionComponent<any> = ({ navigation }) => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const options = sessionOptions(t);
  const { user_data, access, refresh } = useSelector(
    (state: any) => state.login
  );
  const { selectedLanguage } = useSelector(selectPermissions);
  const [showLogoutSession, setShowLogoutSession] = useState(false);
  const [selectedOption, setSelectedOption] = useState(
    t("Texts.Session.Fingerprint")
  );
  const [isPasscodeModalVisible, setIsPasscodeModalVisible] = useState(false);
  const [isPasswordModalVisible, setIsPasswordModalVisible] = useState(false);
  const [passcode, setPasscode] = useState("");
  const [passcodeError, setPasscodeError] = useState("");
  const [password, setPassword] = useState("");
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [isPasscodeBlocked, setIsPasscodeBlocked] = useState(false);
  const [isLoginButtonEnabled, setIsLoginButtonEnabled] = useState(false);
  const [loader, setLoader] = useState(false);
  const [username, setUsername] = useState(user_data.username);
  const [passwordError, setPasswordError] = useState("");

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

    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      backAction
    );

    return () => backHandler.remove();
  }, []);
  useFocusEffect(
    useCallback(() => {
      getUserSettings();
      fetchUserDetails(); // Fetch user details whenever the screen comes into focus
    }, [])
  );

  const fetchUserDetails = async () => {
    setLoader(true);
    await axios({
      url: Configuration.BaseURL + Configuration.EndPoints.FetchUserDetails,
      method: "GET",
      headers: {
        Accept: "application/json",
        "cache-control": "no-cache",
        Authorization: "Bearer " + `${access}`,
      },
    })
      .then((response: any) => {
        setLoader(false);
        if (response.status === 200) {
          const userData = response?.data?.data;
          setUsername(userData?.username);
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
  const getUserSettings = async () => {
    await apiService
      .get({
        endPoint: `${Config.BaseURL}${Config.EndPoints.Settings}${user_data?.user_id}/`,
        withCredentials: true,
      })
      .then((response: any) => {
        if (response.status === 200) {
          const settings = response?.data?.data;
          dispatch(
            updateUserDataField({
              field: "is_passcode_enabled_ind",
              value: settings?.is_passcode_enabled_ind,
            })
          );
          dispatch(
            updateUserDataField({
              field: "is_fingerprint_enabled_ind",
              value: settings?.is_fingerprint_enabled_ind,
            })
          );
          dispatch(
            updateUserDataField({
              field: "is_passcode_save_ind",
              value: settings?.is_passcode_save_ind,
            })
          );
          dispatch(
            updateUserDataField({
              field: "is_password_save_ind",
              value: settings?.is_password_save_ind,
            })
          );
        }
      })
      .catch((error) => {
        if (error?.response?.status == 401) {
          handleTokenExpiry(navigation);
        } else if (error?.response?.status == 400) {
          Toast.show({
            description: JSON.stringify(error?.response?.data?.errors),
          });
        } else {
          Toast.show({
            description: t("Texts.Common.ErrorMessage"),
          });
        }
      });
  };
  const authenticateWithBiometrics = async () => {
    try {
      const { available, biometryType } =
        await ReactNativeBiometricsLegacy.isSensorAvailable();

      if (!available) {
        Alert.alert(
          "Biometric Authentication Unavailable",
          "Your device does not support biometric authentication."
        );
        return false;
      }

      if (Platform.OS === "ios") {
        if (biometryType === "FaceID" || biometryType === "TouchID") {
          const result = await ReactNativeBiometricsLegacy.simplePrompt({
            promptMessage: "Authenticate with Face ID to proceed",
          });
          if (result?.success) {
            return true;
          } else {
            Alert.alert(
              "Authentication Failed",
              "You could not be authenticated. Please try again."
            );
            return false;
          }
        } else {
          Alert.alert(
            "Biometric Not Supported",
            "Face ID or Touch ID is not supported on this device."
          );
          return false;
        }
      } else if (Platform.OS === "android") {
        if (biometryType === BiometryTypes.Biometrics) {
          const result = await ReactNativeBiometricsLegacy.simplePrompt({
            promptMessage: "Authenticate with biometrics to proceed",
          });
          if (result?.success) {
            return true;
          } else {
            Alert.alert(
              "Authentication Failed",
              "You could not be authenticated. Please try again."
            );
            return false;
          }
        } else {
          Alert.alert(
            "Biometric Not Supported",
            "Fingerprint or Face recognition is not supported on this device."
          );
          return false;
        }
      }
    } catch (error) {
      console.error("Biometric authentication error:", error);
      return false;
    }
  };
  const BiometricLogin = async () => {
    try {
      const result = await axios({
        method: "post",
        url: `${Configuration.BaseURL}${Configuration.EndPoints.RefreshToken}`,
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        data: {
          refresh: refresh,
        },
      });
      if (result?.status === 200) {
        dispatch(setAccessToken(result?.data?.data?.access));
        navigation.navigate(SCREEN_NAMES.home);
      }
    } catch (error: any) {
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
    }
  };
  const validatePassword = (password: string) => {
    const isValid =
      password.length >= 8 &&
      /[A-Z]/.test(password) &&
      /\d/.test(password) &&
      /[!@#$%^&*]/.test(password);
    return isValid;
  };
  const handleContainerPress = async () => {
    if (selectedOption === t("Texts.Login.Password")) {
      if (user_data.is_password_save_ind) {
        setIsPasswordModalVisible(true);
      } else {
        Toast.show({ description: t("Texts.Session.PasswordNotEnabled") });
      }
    }
    if (selectedOption == t("Texts.Session.PinLabel")) {
      if (user_data.is_passcode_enabled_ind) {
        if (!isPasscodeBlocked) {
          setIsPasscodeModalVisible(true);
        } else {
          if (user_data.is_password_save_ind) {
            Toast.show({
              description:
                "Your number of attempts for passcode has been completed. Please login with your password.",
            });
          } else {
            Toast.show({
              description:
                "Your number of attempts for passcode has been completed. Please do logout.",
            });
          }
        }
      } else {
        Toast.show({ description: t("Texts.Session.PasscodeNotEnabled") });
      }
    }
    if (selectedOption === t("Texts.Session.Fingerprint")) {
      if (user_data?.is_fingerprint_enabled_ind) {
        const isBiometricAuthenticated = await authenticateWithBiometrics();
        if (isBiometricAuthenticated) {
          BiometricLogin();
        }
      } else {
        Toast.show({ description: t("Texts.Session.FingerPrintNotEnabled") });
      }
    }
  };

  const handlePasscodeDelete = () => {
    setPasscode((prev) => prev?.slice(0, -1));
  };

  const handleLogout = async () => {
    const deviceId = await DeviceInfo.getUniqueId();
    await axios({
      method: "post",
      url: `${Configuration.BaseURL}${Configuration.EndPoints.Logout}`,
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        Authorization: `Bearer ${store.getState()?.login?.access}`,
      },
      data: { access_token: access, device_id: deviceId },
    })
      .then((response: any) => {
        if (response?.status === 200) {
          resetNavigationFlow();
          setShowLogoutSession(false);
        }
      })
      .catch((error: any) => {
        setShowLogoutSession(false);
        resetNavigationFlow();
      });
  };

  const handlePasscodeModalClose = () => {
    setIsPasscodeModalVisible(false);
    setPasscode("");
    setPasscodeError("");
  };

  const handlePasswordChange = (text: string) => {
    setPassword(text);
    setPasswordError("");
    const isValid = validatePassword(text);
    setIsLoginButtonEnabled(isValid);
  };

  const handlePasswordModalClose = () => {
    setIsPasswordModalVisible(false);
    setPassword("");
    setPasswordError("");
    setIsLoginButtonEnabled(false);
  };

  const handleOptionPress = (option: string) => {
    setSelectedOption(option);
  };

  const handleLogoutClick = () => {
    setShowLogoutSession(true);
  };

  /**
   * API methods implementation
   */

  const handlePasscodeChange = (key: string) => {
    setPasscodeError("");

    const currentPasscode = passcode || "";
    if (currentPasscode?.length >= 6) return;

    const newPasscode = currentPasscode + key;

    setPasscode(newPasscode);

    if (newPasscode?.length === 6) {
      setTimeout(() => {
        verifyPasscode(newPasscode);
      }, 100);
    }
  };

  const verifyPasscode = async (enteredPasscode: string) => {
    try {
      const response = await apiService.post({
        endPoint:
          Configuration.BaseURL + Configuration.EndPoints.VerifyPasscode,
        payload: { username: username, passcode: enteredPasscode },
        withCredentials: false,
      });

      if (response.status === 200) {
        dispatch(setAccessToken(response?.data?.data?.access));
        dispatch(setIsUserLoggedOut(false));
        navigation.navigate(SCREEN_NAMES.home);
      }
    } catch (error: any) {
      setPasscodeError(error?.response?.data?.message || "");

      if (!error.response?.data?.errors?.is_passcode_enabled_ind) {
        dispatch(
          updateUserDataField({
            field: "is_passcode_enabled_ind",
            value: error.response.data.errors.is_passcode_enabled_ind,
          })
        );
        setIsPasscodeBlocked(true);
        handlePasscodeModalClose();
      } else {
        setTimeout(() => {
          setPasscode("");
        }, 2000);
      }

      if (error?.response?.status === 400 || error?.response?.status === 401) {
      } else {
        Toast.show({
          description: t("Texts.Common.ErrorMessage"),
        });
      }
    }
  };

  const handlePasswordSubmit = async () => {
    try {
      const response = await axios.post(
        `${Configuration.BaseURL}${Configuration.EndPoints.VerifyPassword}`,
        { username: username, password: password }
      );
      if (response?.status === 200) {
        dispatch(setAccessToken(response.data.data.access));
        dispatch(setRefreshToken(response.data.data.refresh));
        dispatch(setUserData(response.data.data.user_data));
        dispatch(setIsLoggedIn(true));
        dispatch(setIsUserLoggedOut(false));
        navigation.navigate(SCREEN_NAMES.home);
      } else {
        Toast.show({
          description: `Unexpected response status: ${response.status}`,
        });
      }
    } catch (error: any) {
      setPassword("");
      setIsLoginButtonEnabled(false);
      if (error?.response?.status == 401) {
        setPasswordError("Invalid Credentials");
      } else if (error?.response?.status == 400) {
        setPasswordError("Invalid Credentials");
      } else {
        setPasswordError(t("Texts.Common.ErrorMessage"));
        Toast.show({
          description: t("Texts.Common.ErrorMessage"),
        });
      }
    }
  };

  /**
   * UI methods implementations
   */
  const renderLogoutConfirmation = () => {
    return (
      <ActionSheet
        isOpen={showLogoutSession}
        onClose={() => setShowLogoutSession(false)}
      >
        <View style={styles.logoutModal}>
          <Text style={styles.title}>
            {t("Texts.SideMenu.LogoutDescription")}
          </Text>

          <View style={styles.labelView}>
            <TouchableOpacity
              onPress={() => {
                setShowLogoutSession(false);
              }}
              style={{ ...styles.warningBtn, backgroundColor: appColor.white }}
            >
              <Text style={styles.btnLabel}>{t("Texts.SideMenu.No")}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleLogout}
              style={{ ...styles.warningBtn, backgroundColor: appColor.red }}
            >
              <Text style={{ ...styles.btnLabel, color: appColor.white }}>
                {t("Texts.SideMenu.Yes")}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ActionSheet>
    );
  };
  const renderPasscodeModal = () => {
    return (
      <Modal
        visible={isPasscodeModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={handlePasscodeModalClose}
      >
        <View style={styles.fullScreenModalContainer}>
          <View style={styles.fullScreenModalContent}>
            <TouchableOpacity
              style={styles.closeIcon}
              onPress={handlePasscodeModalClose}
            >
              <Ionicons name="close" size={30} color={appColor.white} />
            </TouchableOpacity>
            <Text style={styles.modalTitle}>{t("Texts.Session.Passcode")}</Text>
            {passcodeError && <Text style={styles.error}>{passcodeError}</Text>}
            <View style={styles.dotsContainer}>
              {Array(6)
                .fill("")
                .map((_, index) => (
                  <View
                    key={index}
                    style={[
                      styles.dot,
                      {
                        opacity: passcode.length > index ? 1 : 0.3,
                      },
                    ]}
                  />
                ))}
            </View>
            <NumberPad
              onKeyPress={(key) => handlePasscodeChange(key)}
              onDelete={handlePasscodeDelete}
            />
          </View>
        </View>
      </Modal>
    );
  };

  const renderPasswordModal = () => {
    return (
      <Modal
        visible={isPasswordModalVisible}
        transparent={true}
        animationType="slide"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.title}>
              {t("Texts.Settings.EnterPassword")}
            </Text>
            <Text style={styles.info}>
              {t("Texts.Session.DescriptionPassword")}
            </Text>

            <View style={styles.inputContainer}>
              <TextInput
                placeholder={t("Texts.Session.Password")}
                value={password}
                onChangeText={handlePasswordChange}
                secureTextEntry={!passwordVisible}
                style={styles.input}
                placeholderTextColor={appColor.greyText}
                textAlign={selectedLanguage === "ar" ? "right" : "left"}
              />
              <TouchableOpacity
                onPress={() => setPasswordVisible(!passwordVisible)}
              >
                <Icon
                  name={passwordVisible ? "eye" : "eye-slash"}
                  size={18}
                  color={appColor.greyText}
                  style={styles.icon}
                />
              </TouchableOpacity>
            </View>
            {passwordError !== "" ? (
              <Text style={styles.error}>{passwordError}</Text>
            ) : (
              ""
            )}
            <Button
              text={t("Texts.Session.Login")}
              onPress={handlePasswordSubmit}
              disabled={!isLoginButtonEnabled}
            />
            <Button
              text={t("Texts.Home.Cancel")}
              onPress={handlePasswordModalClose}
              style={styles.cancelButton}
            />
          </View>
        </View>
      </Modal>
    );
  };

  const renderHeader = () => {
    return (
      <View style={styles.logoContainer}>
        <FastImage
          source={require("../../assets/images/antro_logo1.png")}
          style={styles.logo}
          resizeMode={FastImage.resizeMode.contain}
        />
      </View>
    );
  };

  const renderImageSection = () => {
    return (
      <View style={styles.imageContainer}>
        {user_data?.image == null || user_data.image === "" ? (
          <UserIcon style={styles.userImage} />
        ) : (
          <FastImage
            source={{ uri: user_data?.image }}
            style={styles.userImage}
          />
        )}
        <Text style={styles.userTitle}>Welcome, {username || "User"}</Text>
      </View>
    );
  };

  const renderOptionList = () => {
    return (
      <View style={styles.optionBoxContainer}>
        <Text style={styles.login}>{t("Texts.Settings.Login")}</Text>
        <View style={styles.optionsBox}>
          {options.map((option, index) => (
            <View key={option}>
              <TouchableOpacity
                style={[
                  styles.optionBox,
                  selectedOption === option && styles.selectedOptionBox,
                ]}
                onPress={() => handleOptionPress(option)}
              >
                <Text
                  style={[
                    styles.optionText,
                    selectedOption === option && styles.selectedOptionText,
                  ]}
                >
                  {option}
                </Text>
              </TouchableOpacity>
              {/* {index < 2 && <View style={styles.divider} />} */}
            </View>
          ))}
        </View>
      </View>
    );
  };

  const renderLabels = () => {
    return (
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          width: "90%",
        }}
      >
        <View>
          {/* <Text style={styles.additionalText}>
            {`Not ${user_data?.username} ?`}
          </Text> */}
          <TouchableOpacity
            onPress={() => navigation.navigate(SCREEN_NAMES.privacyPolicy)}
          >
            <Text style={styles.privacyPolicy}>
              {t("Texts.SideMenu.PrivacyPolicy")}
            </Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity onPress={handleLogoutClick}>
          {selectedLanguage == "en" ? (
            <Logout />
          ) : (
            <Logout style={styles.rotatedLogout} />
          )}
        </TouchableOpacity>
      </View>
    );
  };

  const renderBottomView = () => {
    return (
      <View style={styles.bottom}>
        <Text style={styles.powerByLabel}>{t("Texts.QRscreen.PoweredBy")}</Text>

        <FastImage
          source={require("../../assets/images/antro_logo1.png")}
          style={styles.logo2}
          resizeMode={FastImage.resizeMode.contain}
        />
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar
        hidden={true}
        translucent={true}
        backgroundColor="transparent"
      />
      {renderHeader()}
      <View style={styles.cardContainer}>
        {renderImageSection()}
        {renderOptionList()}
        <View style={styles.loginButtonContainer}>
          <Button
            onPress={handleContainerPress}
            text={`${t("Texts.Settings.Login")} ${selectedOption}`}
            textStyle={styles.buttonStyle}
          />
        </View>
        <View style={styles.dividerLine} />
        {renderLabels()}
      </View>
      {renderPasscodeModal()}
      {renderPasswordModal()}
      {renderBottomView()}
      {renderLogoutConfirmation()}
    </SafeAreaView>
  );
};

export default SessionScreen;
