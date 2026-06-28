import React, { FunctionComponent, useEffect, useState } from "react";
import {
  Alert,
  BackHandler,
  Platform,
  SafeAreaView,
  ScrollView,
  Switch,
  TouchableOpacity,
  View,
} from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { Toast } from "native-base";
import { ReactNativeBiometricsLegacy } from "react-native-biometrics";
import DeviceInfo from "react-native-device-info";
import axios from "axios";

import styles from "./styles";
import {
  BackIcon,
  ChevronRight,
  Delete,
  FieldPrivacy,
  Logout,
  PasswordIcon,
  ResetPwd,
  UpdatePwd,
  UserIcn,
} from "../../assets/svg";
import Header from "../../components/header";
import { SCREEN_NAMES } from "../../constants";
import { Config } from "../../api/config";
import { handleTokenExpiry, resetNavigationFlow } from "../../utils/functions";
import { apiService } from "../../api/apiservice";
import {
  setActiveBottomTabIndex,
  setIsUserLoggedOut,
  setPasscodeValue,
  setPasswordValue,
  updateUserDataField,
} from "../../redux/reducers/login";
import PasscodeModal from "../createpasscode";
import CreatePassword from "../createpassword";
import { Config as Configuration } from "../../api/config";
import ConfirmationModal from "./components/ConfirmationModal";
import { Text } from "../../components";
import { normalize } from "../../utils/normalize";
import CreateProfileSkeleton from "../../components/skeleton/profileSkeleton";
import { useTranslation } from "react-i18next";
import { selectPermissions } from "../../redux/reducers/permissions";
import { store } from "../../redux/store";

const SettingScreen: FunctionComponent<any> = ({ navigation, route }) => {
  const { biometricDisabled } = route?.params || false;
  const dispatch = useDispatch();
  const { t } = useTranslation();

  const { activeProfile, passcodeValue, user_data, access } = useSelector(
    (state: any) => state.login
  );
  const { selectedLanguage } = useSelector(selectPermissions);
  const [isDeleteConfirmation, setIsDeleteConfirmation] = useState(false);
  const [profileList, setProfileList] = useState([]);
  const [isLogout, setIsLogout] = useState(false);
  const [isPasscodeModalVisible, setPasscodeModalVisible] = useState(false);
  const [isPasswordModalVisible, setPasswordModalVisible] = useState(false);
  const [isPasswordCreated, setIsPasswordCreated] = useState(false);
  const [isBiometricAvailable, setIsBiometricAvailable] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const backAction = () => {
      if (!biometricDisabled) {
        navigation.navigate(SCREEN_NAMES.sidemenu);
        dispatch(setActiveBottomTabIndex(4));
      }
      return true;
    };
    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      backAction
    );
    return () => backHandler.remove();
  }, [dispatch, navigation]);

  useEffect(() => {
    authenticateWithBiometrics();
    getProfiles();
    fetchUserDetails();
    setTimeout(() => {
      setIsLoading(false);
    }, 1500);
  }, []);

  const authenticateWithBiometrics = async () => {
    const { available } = await ReactNativeBiometricsLegacy.isSensorAvailable();

    if (!available) {
      setIsBiometricAvailable(false);
    } else setIsBiometricAvailable(true);
  };

  const handleLogout = () => {
    if (
      user_data?.is_fingerprint_enabled_ind ||
      user_data.is_password_save_ind ||
      (user_data.is_passcode_save_ind && user_data.is_passcode_enabled_ind)
    ) {
      setIsLogout(false);
      dispatch(setIsUserLoggedOut(true));
      navigation.navigate(SCREEN_NAMES.sessionScreen);
    } else logOutUser();
  };

  const handleUpdatePasscode = () => {
    if (user_data.is_passcode_save_ind) {
      setPasscodeModalVisible(true);
    } else {
      Alert.alert(t("Texts.SideMenu.NotCreatedPasscode"));
    }
  };
  const handleNavigationDetails = (input: any) => {
    if (input !== "user_details") {
      navigation.navigate(SCREEN_NAMES.userDetails, { comingFrom: input });
    } else {
      navigation.navigate(SCREEN_NAMES.manageAccount);
    }
  };
  const closeModal = () => {
    setPasscodeModalVisible(false);
  };
  const handlePasswordButtonPress = async () => {
    if (user_data?.is_password_save_ind == false) {
      setPasswordModalVisible(true);
    } else {
      handleResetFunctionality("update_password");
    }
  };

  const handlePasswordResetButtonPress = async () => {
    handleResetFunctionality("reset_password");
  };

  const closePasswordModal = () => {
    setPasswordModalVisible(false);
  };

  const handlePasswordSet = (password: any) => {
    dispatch(setPasswordValue(password));
    setIsPasswordCreated(true);
    closePasswordModal();
  };

  const showLogoutModal = () => {
    setIsLogout(true);
  };

  const invokeDeleteCheck = () => {
    if (!activeProfile?.Profile_Verification?.is_corporate_ind)
      handleDeleteAPI();
    else setIsDeleteConfirmation(false);
  };

  /**
   * API Implementation methods
   */
  const fetchUserDetails = async () => {
    await axios({
      url: Config.BaseURL + Config.EndPoints.FetchUserDetails,
      method: "GET",
      headers: {
        Accept: "application/json",
        "cache-control": "no-cache",
        Authorization: "Bearer " + `${access}`,
      },
    })
      .then((response: any) => {
        if (response?.status === 200) {
          const userData = response?.data?.data;
          dispatch(
            updateUserDataField({
              field: "is_passcode_enabled_ind",
              value: userData?.is_passcode_enabled_ind,
            })
          );
          dispatch(
            updateUserDataField({
              field: "is_fingerprint_enabled_ind",
              value: userData?.is_fingerprint_enabled_ind,
            })
          );
          dispatch(
            updateUserDataField({
              field: "is_passcode_save_ind",
              value: userData?.is_passcode_save_ind,
            })
          );
          dispatch(
            updateUserDataField({
              field: "is_password_save_ind",
              value: userData?.is_password_save_ind,
            })
          );
        }
      })
      .catch((error) => {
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
  const getProfiles = async () => {
    await apiService
      .get({
        endPoint: `${Config.BaseURL}${Config.EndPoints.Profiles}`,
        withCredentials: true,
      })
      .then((response: any) => {
        if (response.status === 200) {
          setProfileList(response?.data?.data);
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

  const handleDeleteAPI = async () => {
    await apiService
      .delete({
        endPoint: `${Config.BaseURL}${Config.EndPoints.CreateProfile}`,
        withCredentials: true,
        payload: {
          id: activeProfile?.profile_id,
        },
      })
      .then((response) => {
        if (response?.status === 200) {
          setIsDeleteConfirmation(false);
          Toast.show({ description: t("Texts.ToastMessage.DeleteProfile") });
          navigation.navigate(SCREEN_NAMES.home);
          dispatch(setActiveBottomTabIndex(0));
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
  const handleBiometricToggle = async (value: any) => {
    dispatch(
      updateUserDataField({
        field: "is_fingerprint_enabled_ind",
        value: value,
      })
    );
    await apiService
      .put({
        endPoint: `${Configuration.BaseURL}${Configuration.EndPoints.FingerprintToggle}`,
        payLoad: {},
        withCredentials: true,
      })
      .then((response) => {
        if (response?.status == 200) {
        }
      })
      .catch((error) => {
        dispatch(
          updateUserDataField({
            field: "is_fingerprint_enabled_ind",
            value: !value,
          })
        );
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
  const handlePasscodeToggle = async (value: boolean) => {
    if (!user_data.is_passcode_save_ind) {
      setPasscodeModalVisible(true);
    } else if (user_data?.is_passcode_save_ind) {
      dispatch(
        updateUserDataField({
          field: "is_passcode_enabled_ind",
          value: value,
        })
      );
      if (biometricDisabled) {
        navigation.navigate(SCREEN_NAMES.home);
      }
      await apiService
        .put({
          endPoint: `${Configuration.BaseURL}${Configuration.EndPoints.PasscodeToggle}`,
          payLoad: {},
          withCredentials: true,
        })
        .then((response) => {
          if (response?.status == 200) {
          }
        })
        .catch((error) => {
          dispatch(
            updateUserDataField({
              field: "is_passcode_enabled_ind",
              value: !value,
            })
          );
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
    } else {
      dispatch(
        updateUserDataField({
          field: "is_passcode_enabled_ind",
          value: !value,
        })
      );
    }
  };
  const handlePasscodeSet = async (passcode: any) => {
    if (user_data.is_passcode_save_ind && user_data.is_passcode_enabled_ind) {
      await apiService
        .post({
          endPoint:
            Configuration.BaseURL + Configuration.EndPoints.ChangePasscode,
          payload: {
            old_passcode: passcodeValue,
            new_passcode: passcode,
            confirm_new_passcode: passcode,
          },
          withCredentials: true,
        })
        .then((response) => {
          if (response?.status === 200) {
            Alert.alert("Passcode Updated successfully.");
          }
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
              description: t("Texts.Common.ErrorMessage"),
            });
          }
        });
    } else {
      dispatch(
        updateUserDataField({
          field: "is_passcode_save_ind",
          value: true,
        })
      );
      dispatch(
        updateUserDataField({
          field: "is_passcode_enabled_ind",
          value: true,
        })
      );
      await apiService
        .post({
          endPoint:
            Configuration.BaseURL + Configuration.EndPoints.CreatePasscode,
          payload: { passcode: passcode },
        })
        .then((response) => {
          if (response?.status === 201) {
            dispatch(setPasscodeValue(passcode));
            if (biometricDisabled) {
              Alert.alert(
                "Passcode Created Successfully",
                "Your passcode has been successfully created. You can now use your passcode for authentication.", // Subtext only when biometric is disabled
                [
                  {
                    text: "OK",
                    onPress: () => {
                      navigation.navigate(SCREEN_NAMES.home);
                    },
                  },
                ]
              );
            } else {
              Alert.alert("Passcode Created Successfully");
            }
            closeModal();
          } else {
            dispatch(
              updateUserDataField({
                field: "is_passcode_save_ind",
                value: false,
              })
            );
            dispatch(
              updateUserDataField({
                field: "is_passcode_enabled_ind",
                value: true,
              })
            );
          }
        })
        .catch((error: any) => {
          dispatch(
            updateUserDataField({
              field: "is_passcode_save_ind",
              value: false,
            })
          );
          dispatch(
            updateUserDataField({
              field: "is_passcode_enabled_ind",
              value: true,
            })
          );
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
    }
  };

  const handleResetFunctionality = async (type: string) => {
    await apiService
      .post({
        endPoint: Configuration.BaseURL + Configuration.EndPoints.ResetFeature,
        payload: { reset_type: type },
      })
      .then((response) => {
        if (response?.status == 200) {
          Toast.show({
            description: response?.data?.data?.message,
          });
        }
      })
      .catch((error: any) => {
        if (error?.response?.status == 401) {
          Toast.show({
            description: "You have been loggout out",
          });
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
  const logOutUser = async () => {
    const deviceId = await DeviceInfo.getUniqueId();
    await axios({
      method: "post",
      url: `${Configuration.BaseURL}${Configuration.EndPoints.Logout}`,
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        Authorization: `Bearer ${store.getState().login.access}`,
      },
      data: { access_token: access, device_id: deviceId },
    })
      .then((response: any) => {
        if (response?.status === 200) {
          resetNavigationFlow();
          setIsLogout(false);
        }
      })
      .catch((error: any) => {
        setIsLogout(false);
        resetNavigationFlow();
      });
  };

  return (
    <SafeAreaView style={styles.container}>
      <Header
        showBackArrow
        screenName={t("Texts.Settings.ScreenName")}
        onPressBack={() => {
          if (!biometricDisabled) {
            navigation.goBack();
          }
        }}
      />
      {isLoading ? (
        <CreateProfileSkeleton fieldCount={4} showImage={false} />
      ) : (
        <ScrollView style={styles.scrollview}>
          {!biometricDisabled && (
            <TouchableOpacity
              style={styles.row}
              onPress={() => handleNavigationDetails("user_details")}
            >
              <View style={styles.itemLeft}>
                <UserIcn
                  style={selectedLanguage == "ar" ? styles.Icon : null}
                />
                <View>
                  <Text
                    fontSize={"16"}
                    fontWeight={"bold"}
                    lineHeight={"20"}
                    pl={"4"}
                  >
                    {t("Texts.SideMenu.AccountManage")}
                  </Text>
                  <Text
                    fontSize={"12"}
                    fontWeight={"regular"}
                    lineHeight={"15"}
                    pl={"4"}
                  >
                    {t("Texts.SideMenu.AccountManageLabel")}
                  </Text>
                </View>
              </View>
              <View style={styles.itemRight}>
                {selectedLanguage == "en" ? <ChevronRight /> : <BackIcon />}
              </View>
            </TouchableOpacity>
          )}
          {!biometricDisabled && (
            <TouchableOpacity
              style={styles.row}
              onPress={() => navigation.navigate(SCREEN_NAMES.fieldPrivacy)}
            >
              <View style={styles.itemLeft}>
                <FieldPrivacy
                  style={selectedLanguage == "ar" ? styles.Icon : null}
                />
                <View>
                  <Text
                    fontSize={"16"}
                    fontWeight={"bold"}
                    lineHeight={"20"}
                    pl={"4"}
                  >
                    {t("Texts.SideMenu.FieldPrivacy")}
                  </Text>
                  <Text
                    fontSize={"12"}
                    fontWeight={"regular"}
                    lineHeight={"15"}
                    pl={"4"}
                  >
                    {t("Texts.SideMenu.FieldPrivacyLabel")}
                  </Text>
                </View>
              </View>
              <View style={styles.itemRight}>
                {selectedLanguage == "en" ? <ChevronRight /> : <BackIcon />}
              </View>
            </TouchableOpacity>
          )}
          {!biometricDisabled && (
            <TouchableOpacity
              style={styles.row}
              onPress={
                user_data.email !== null
                  ? handlePasswordButtonPress
                  : () => handleNavigationDetails("Create Password")
              }
            >
              <View style={styles.itemLeft}>
                {user_data?.is_password_save_ind ? (
                  <UpdatePwd
                    style={selectedLanguage == "ar" ? styles.Icon : null}
                  />
                ) : (
                  <PasswordIcon
                    style={selectedLanguage == "ar" ? styles.Icon : null}
                  />
                )}
                <View>
                  <Text
                    fontSize={"16"}
                    fontWeight={"bold"}
                    lineHeight={"20"}
                    pl={"4"}
                  >
                    {user_data?.is_password_save_ind
                      ? t("Texts.Settings.UpdatePassword")
                      : t("Texts.SideMenu.Password")}
                  </Text>
                  <Text
                    fontSize={"12"}
                    fontWeight={"regular"}
                    lineHeight={"15"}
                    pl={"4"}
                  >
                    {user_data?.password_save_ind
                      ? t("Texts.Settings.UpdatePasswordSecurely")
                      : t("Texts.SideMenu.SecurePassword")}
                  </Text>
                </View>
              </View>
              <View style={styles.itemRight}>
                {selectedLanguage == "en" ? <ChevronRight /> : <BackIcon />}
              </View>
            </TouchableOpacity>
          )}
          {!biometricDisabled && user_data?.is_password_save_ind && (
            <TouchableOpacity
              style={styles.row}
              onPress={
                user_data?.email !== null
                  ? handlePasswordResetButtonPress
                  : () => handleNavigationDetails("Reset Password")
              }
            >
              <View style={styles.itemLeft}>
                <ResetPwd
                  style={selectedLanguage == "ar" ? styles.Icon : null}
                />
                <View>
                  <Text
                    fontSize={"16"}
                    fontWeight={"bold"}
                    lineHeight={"20"}
                    pl={"4"}
                  >
                    {t("Texts.Settings.ResetPassword")}
                  </Text>
                  <Text
                    fontSize={"12"}
                    fontWeight={"regular"}
                    lineHeight={"15"}
                    pl={"4"}
                  >
                    {user_data?.is_password_save_ind
                      ? t("Texts.Settings.ResetPasswordSecurely")
                      : t("Texts.SideMenu.SecurePassword")}
                  </Text>
                </View>
              </View>
              <View style={styles.itemRight}>
                {selectedLanguage == "en" ? <ChevronRight /> : <BackIcon />}
              </View>
            </TouchableOpacity>
          )}

          {isBiometricAvailable && Platform.OS == "android" && (
            <View style={styles.settingToggleView}>
              <Text fontSize={"16"} fontWeight={"bold"}>
                {t("Texts.SideMenu.Biometric")}
              </Text>
              <Switch
                value={user_data?.is_fingerprint_enabled_ind}
                onValueChange={handleBiometricToggle}
                trackColor={{ false: "gray" }}
              />
            </View>
          )}
          <View style={styles.settingToggleView}>
            <Text fontSize={"16"} fontWeight={"bold"}>
              {t("Texts.SideMenu.Passcode")}
            </Text>
            <Switch
              value={user_data?.is_passcode_enabled_ind}
              onValueChange={handlePasscodeToggle}
              trackColor={{ false: "gray" }}
            />
          </View>
          {user_data.is_passcode_enabled_ind &&
            user_data.is_passcode_save_ind && (
              <TouchableOpacity
                style={[
                  styles.settingToggleView,
                  { paddingHorizontal: normalize(0) },
                  selectedLanguage === "ar" && styles.padding,
                ]}
                onPress={handleUpdatePasscode}
              >
                <View style={styles.itemLeft}>
                  <Text
                    fontSize={"16"}
                    fontWeight={"bold"}
                    lineHeight={"20"}
                    pl={"4"}
                  >
                    {t("Texts.SideMenu.UpdatePasscode")}
                  </Text>
                </View>
                <View style={styles.itemRight}>
                  {selectedLanguage == "en" ? <ChevronRight /> : <BackIcon />}
                </View>
              </TouchableOpacity>
            )}

          {!biometricDisabled &&
            !activeProfile?.Profile_Verification?.is_corporate_ind &&
            profileList?.length > 1 &&
            !activeProfile?.Profile_Verification?.is_default_ind && (
              <TouchableOpacity
                style={styles.row}
                onPress={() => setIsDeleteConfirmation(true)}
              >
                <View style={styles.itemLeft}>
                  <Delete
                    style={selectedLanguage == "ar" ? styles.Icon : null}
                  />
                  <View>
                    <Text
                      fontSize={"16"}
                      fontWeight={"bold"}
                      lineHeight={"20"}
                      pl={"4"}
                    >
                      {t("Texts.SideMenu.DeleteProfile")}
                    </Text>
                    <Text
                      fontSize={"12"}
                      fontWeight={"regular"}
                      lineHeight={"15"}
                      pl={"4"}
                    >
                      {t("Texts.SideMenu.DeleteProfileLabel")}
                    </Text>
                  </View>
                </View>
                <View style={styles.itemRight}>
                  {selectedLanguage == "en" ? <ChevronRight /> : <BackIcon />}
                </View>
              </TouchableOpacity>
            )}
          {!biometricDisabled && (
            <TouchableOpacity style={styles.row} onPress={showLogoutModal}>
              <View style={styles.itemLeft}>
                <Logout
                  style={selectedLanguage == "ar" ? styles.logoutIcon : null}
                />
                <View>
                  <Text
                    fontSize={"16"}
                    fontWeight={"bold"}
                    lineHeight={"20"}
                    pl={"4"}
                  >
                    {t("Texts.SideMenu.Logout")}
                  </Text>
                  <Text
                    fontSize={"12"}
                    fontWeight={"regular"}
                    lineHeight={"15"}
                    pl={"4"}
                  >
                    {t("Texts.SideMenu.LogoutLabel")}
                  </Text>
                </View>
              </View>
              <View style={styles.itemRight}>
                {selectedLanguage == "en" ? <ChevronRight /> : <BackIcon />}
              </View>
            </TouchableOpacity>
          )}
        </ScrollView>
      )}

      {isLogout && (
        <ConfirmationModal
          isOpen={isLogout}
          onClose={() => setIsLogout(false)}
          title={t("Texts.SideMenu.LogoutDescription")}
          onConfirm={handleLogout}
          confirmLabel={t("Texts.SideMenu.Yes")}
          cancelLabel={t("Texts.SideMenu.No")}
        />
      )}
      {isDeleteConfirmation && (
        <ConfirmationModal
          isOpen={isDeleteConfirmation}
          onClose={() => setIsDeleteConfirmation(false)}
          title={t("Texts.SideMenu.DeleteProfileLabel")}
          onConfirm={invokeDeleteCheck}
          confirmLabel={t("Texts.SideMenu.Yes")}
          cancelLabel={t("Texts.SideMenu.No")}
        />
      )}
      <CreatePassword
        isOpen={isPasswordModalVisible}
        onClose={closePasswordModal}
        onPasscodeSet={handlePasswordSet}
        mode={"create"}
      />
      <PasscodeModal
        visible={isPasscodeModalVisible}
        onClose={closeModal}
        onPasscodeSet={handlePasscodeSet}
        modalType={
          user_data.is_passcode_enabled_ind && user_data.is_passcode_save_ind
            ? "update"
            : "create"
        }
      />
    </SafeAreaView>
  );
};

export default SettingScreen;
