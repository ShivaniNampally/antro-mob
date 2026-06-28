import React, { useCallback, useEffect, useState } from "react";
import {
  TouchableOpacity,
  View,
  ScrollView,
  RefreshControl,
  SafeAreaView,
  Alert,
  BackHandler,
  Keyboard,
  Platform,
  Modal as Modal1,
  Animated,
} from "react-native";
import { Toast } from "native-base";
import { useSelector, useDispatch } from "react-redux";
import { useFocusEffect } from "@react-navigation/native";
import { TextInput } from "react-native-paper";
import dynamicLinks from "@react-native-firebase/dynamic-links";
import ReactNativeBiometrics, { BiometryTypes } from "react-native-biometrics";
import RNExitApp from "react-native-exit-app";
import axios from "axios";
import { useTranslation } from "react-i18next";
import RNOtpVerify from "react-native-otp-verify";
import messaging from "@react-native-firebase/messaging";
import DeviceInfo from "react-native-device-info";
import {
  check,
  checkNotifications,
  PERMISSIONS,
  request,
  requestNotifications,
  RESULTS,
} from "react-native-permissions";

//local imports
import {
  Button,
  Loader,
  NumberPad,
  OTPTextInput,
  Text,
} from "../../components";
import { Close_New } from "../../assets/svg";
import styles from "./style";
import { appColor } from "../../constants/colors";
import { normalize } from "../../utils/normalize";
import { Config, Config as Configuration } from "../../api/config";
import { SCREEN_NAMES } from "../../constants";
import {
  setAccessToken,
  setActiveProfile,
  setIsUserLoggedOut,
  setRefreshToken,
  setUserData,
  updateUserDataField,
} from "../../redux/reducers/login";
import FooterNavbar from "../../components/footer-navbar";
import Modal from "../../components/modal";
import EmailInput from "../../components/EmailInput";
import { Validations } from "../../utils/validation";
import PhoneInputNomal from "../../components/PhoneInputNomal";
import { apiService } from "../../api/apiservice";
import { HomeProps, Profile, ProfileField, QRDetails } from "./IHomeInterface";
import HeaderSection from "./Components/HeaderSection";
import UserNameSection from "./Components/UserNameSection";
import ProfileActionSheet from "./Components/Modals/ProfileActionSheet";
import ProfileListActionSheet from "./Components/Modals/ProfileListActionSheet";
import SuccessPopup from "./Components/Modals/SuccessPopup";
import { handleTokenExpiry, resetNavigationFlow } from "../../utils/functions";
import ProfileCard from "./Components/ProfileCard";
import {
  setFilePermission,
  setNotificationPermission,
} from "../../redux/reducers/permissions";
import { showSettingsAlert } from "../../utils/permissions";

const Home: React.FC<HomeProps> = ({ navigation, route }) => {
  const { comingFrom } = route?.params || {};
  const dispatch = useDispatch();
  const { t } = useTranslation();
  const [opacityAnimation] = useState(new Animated.Value(1));

  const [isProfileFlip, setIsProfileFlip] = useState<boolean>(false);
  const { activeProfile, user_data, access } = useSelector(
    (state: any) => state.login
  );
  const [isOpen, setIsOpen] = useState(false);
  const [isMoreOptionOpen, setIsMoreOptionOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [loader, setLoader] = useState(false);
  const [isButtonLoader, isSetButtonLoader] = useState<boolean>(false);
  const [profileList, setProfileList] = useState<Profile[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [qrDetails, setQRDetails] = useState<QRDetails | null>(null);

  const [showProfileModal, setShowProfileModal] = useState(false);
  const [nameOfCard, setNameOfCard] = useState("");
  const [emailAddress, setEmailAddress] = useState("");
  const [emailError, setEmailError] = useState("");
  const [aboutMe, setAboutMe] = useState("");
  const [phone, setPhone] = useState("");
  const [phoneError, setPhoneError] = useState("");
  const [otpText, setOtpText] = useState<string>("");
  const [showOtpInputs, setShowOtpInputs] = useState(false);
  const [OtpError, setOtpError] = useState(false);
  const [showPhoneotpModal, setShowPhoneotpModal] = useState(false);
  const [phoneVerified, setPhoneVerified] = useState(false);
  const [isPhoneAvailable, setIsPhoneAvailable] = useState(false);
  const [emailotpText, setemailOtpText] = useState<string>("");
  const [showEmailOtpInputs, setShowEmailOtpInputs] = useState(false);
  const [emailOtpError, setemailOtpError] = useState(false);
  const [showEmailotpModal, setShowEmailotpModal] = useState(false);
  const [emailVerified, setEmailVerified] = useState(false);
  const [isEmailAvaialable, setIsEmailIdAvaialable] = useState(false);
  const [otpReset, setotpReset] = useState(false);
  const [phoneotpReset, setphoneotpReset] = useState(false);
  const [jobTitle, setJobTitle] = useState<string>("");
  const [company, setCompany] = useState<string>("");
  const [address, setAddress] = useState<string>("");
  const [city, setCity] = useState<string>("");
  const [postalCode, setPostalCode] = useState<string>("");
  const [btnDisabled, setBtnDisabled] = useState(false);
  const [linkCode, setLinkCode] = useState<string | null>(null);
  const [percentage, setPercentage] = useState<number>(0);
  const [isEmailVerifyDisabled, setIsEmailVerifyDisabled] = useState(false);
  const [isPhoneVerifyDisabled, setIsPhoneVerifyDisabled] = useState(false);
  const [originalData, setOriginalData] = useState({
    fullName: "",
    userName: "",
    profileImage: "",
  });
  const [notificationCount, setNotificationCount] = useState<number>(0);
  const [passcode, setPasscode] = useState("");
  const [passcodeError, setPasscodeError] = useState("");
  const [isPasscodeModalVisible, setIsPasscodeModalVisible] = useState(false);
  const [formData, setFormData] = useState<Record<string, string>>(() => {
    const initialData: Record<string, string> = {};

    activeProfile?.profile_data?.forEach((field: ProfileField) => {
      if (field?.value === "") {
        initialData[field.key] = ""; // Only store empty fields
      }
    });

    return initialData;
  });

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchUserDetails();
    fetchNotifications();
    // getVerificationStatus();
    getProfiles();
  }, []);

  useFocusEffect(
    useCallback(() => {
      setIsProfileFlip(false);
      getProfiles();
      fetchNotifications();
      permissionResults();
    }, [])
  );

  useEffect(() => {
    fetchUserDetails();
    // getVerificationStatus();
  }, []);

  const MIN_LENGTH_CITY = 2;
  const MIN_LENGTH_ADDRESS = 5;
  const MIN_LENGTH_POSTAL_CODE = 6;

  useEffect(() => {
    if (activeProfile?.profile_data) {
      const initialData: Record<string, string> = {};
      activeProfile?.profile_data?.forEach((field: ProfileField) => {
        initialData[field.key] = field.value || "";
      });
      setFormData(initialData);
    }
  }, [activeProfile?.profile_data]);

  useFocusEffect(
    useCallback(() => {
      const safeCity = city || "";
      const safeAddress = address || "";
      const safePostalCode = postalCode || "";
      const safeAbout = aboutMe || "";

      const isCityValid =
        safeCity?.length === 0 || safeCity?.length >= MIN_LENGTH_CITY;
      const isAddressValid =
        safeAddress?.length === 0 || safeAddress?.length >= MIN_LENGTH_ADDRESS;
      const isPostalCodeValid =
        safePostalCode?.length === 0 ||
        safePostalCode?.length >= MIN_LENGTH_POSTAL_CODE;

      const isBasicFieldFilled =
        safeCity?.length > 0 ||
        safeAddress?.length > 0 ||
        safePostalCode?.length > 0 ||
        safeAbout?.length > 0;

      const requiredFields: ProfileField[] = [];
      const optionalFields: ProfileField[] = [];

      activeProfile?.profile_data?.forEach((field: ProfileField) => {
        const value = field?.value;
        const isEmpty =
          (typeof value === "string" && value?.trim() === "") || value == null;

        if (!field?.optional && isEmpty) {
          requiredFields.push(field);
        }

        if (field?.optional && isEmpty) {
          optionalFields.push(field);
        }
      });

      const areAllRequiredFieldsFilled = requiredFields?.every((field) => {
        const value = formData[field?.key];

        if (typeof value === "string") {
          return value?.trim()?.length > 0;
        }

        if (typeof value === "number") {
          return !isNaN(value);
        }

        return value != null;
      });

      const isAnyOptionalFieldFilled = optionalFields?.some((field) => {
        const value = formData[field?.key];

        if (typeof value === "string") {
          return value?.trim()?.length > 0;
        }

        if (typeof value === "number") {
          return !isNaN(value);
        }

        return value != null;
      });

      const isEmailOrPhoneVerified = emailVerified || phoneVerified;

      let shouldEnableButton = false;

      if (requiredFields?.length > 0) {
        shouldEnableButton =
          areAllRequiredFieldsFilled &&
          isCityValid &&
          isAddressValid &&
          isPostalCodeValid;
      } else {
        shouldEnableButton =
          (isBasicFieldFilled ||
            isAnyOptionalFieldFilled ||
            isEmailOrPhoneVerified) &&
          isCityValid &&
          isAddressValid &&
          isPostalCodeValid;
      }

      setBtnDisabled(!shouldEnableButton);
    }, [
      city,
      address,
      postalCode,
      aboutMe,
      formData,
      activeProfile,
      phoneVerified,
      emailVerified,
    ])
  );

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

  useEffect(() => {
    const authenticateAndRequestPermission = async () => {
      try {
        if (user_data?.is_fingerprint_enabled_ind) {
          await authenticateWithBiometrics();
        }
        await messaging().registerDeviceForRemoteMessages();
        const permissionGranted = await requestUserPermission();
        const notificationPermissionStatus = await checkNotifications();

        if (
          permissionGranted &&
          notificationPermissionStatus?.status === RESULTS.GRANTED
        ) {
          if (Platform.OS === "ios") {
            const apnsToken = await messaging().getAPNSToken();
            if (!apnsToken) {
              return;
            }
          }
          const token = await messaging().getToken();
          await getToken(token);
        } else {
          await requestNotificationPermissions();
          if (Platform.OS === "android" || Platform.OS === "ios") {
            await requestFilePermissions();
          }
        }
      } catch (error) {
        console.log("Error in authenticateAndRequestPermission:", error);
      }
    };
    authenticateAndRequestPermission();

    // 🔹 Token Refresh Listener
    const unsubscribe = messaging().onTokenRefresh(async (newToken) => {
      await getToken(newToken);
    });

    return () => {
      unsubscribe();
    };
  }, []);

  const fetchNotifications = async () => {
    await apiService
      .get({
        endPoint: `${Configuration.BaseURL}${Configuration.EndPoints.NotificationList}`,
        withCredentials: true,
      })
      .then((response) => {
        setRefreshing(false);
        setIsLoading(false);
        if (response?.status === 200) {
          setNotificationCount(response?.data?.results?.unread_count);
        }
      })
      .catch((error) => {
        setRefreshing(false);
        setIsLoading(false);
        if (error?.response?.status === 401) {
          handleTokenExpiry(navigation);
        } else if (error?.response?.status === 400) {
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
  useEffect(() => {
    if (!access) return;

    const ws = new WebSocket(
      `${Config.BaseWsURL}ws/user_notifications/?token=${access}`
    );

    ws.onopen = () => {
      console.log("Connected to WebSocket Server!");
    };

    ws.onmessage = () => {
      fetchNotifications();
    };

    ws.onerror = (e) => {
      console.error("WebSocket Error: ", e.message);
    };

    ws.onclose = (e) => {
      console.log("Connection closed: ", e.code, e.reason);
    };

    return () => {
      ws.close();
    };
  }, [access]);

  const requestUserPermission = useCallback(async () => {
    try {
      const authStatus = await messaging().requestPermission();
      const enabled =
        authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
        authStatus === messaging.AuthorizationStatus.PROVISIONAL;

      return enabled;
    } catch (error) {
      console.error("Error requesting notification permission:", error);
      return false;
    }
  }, []);
  useEffect(() => {
    startOtpListening();
    return () => {
      RNOtpVerify.removeListener();
    };
  }, [
    isPhoneVerifyDisabled,
    isEmailVerifyDisabled,
    showEmailOtpInputs,
    showOtpInputs,
    phoneotpReset,
    otpReset,
  ]);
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
        if (showEmailOtpInputs) {
          setemailOtpText(otp);
        } else {
          setOtpText(otp);
        }
        Keyboard.dismiss();
        RNOtpVerify.removeListener();
      } else {
        console.error("No valid OTP found in the message");
      }
    } catch (error) {
      console.error("Error extracting OTP:", error);
    }
  };

  const getToken = async (token: string) => {
    try {
      const deviceId = await DeviceInfo.getUniqueId();
      await apiService.post({
        endPoint: `${Configuration.BaseURL}${Configuration.EndPoints.UpdateFcmToken}`,
        withCredentials: true,
        payload: { device_id: deviceId, fcm_token: token },
      });
    } catch (error: any) {
      if (error?.response?.status === 401) {
        handleTokenExpiry(navigation);
      } else if (error?.response?.status === 400) {
        Toast.show({ description: error?.response?.data?.message });
      } else {
        Toast.show({
          description: t("Texts.Common.ErrorMessage"),
        });
      }
    }
  };
  const authenticateWithBiometrics = async () => {
    try {
      const rnBiometrics = new ReactNativeBiometrics({
        allowDeviceCredentials: true,
      });
      const { available, biometryType } =
        await rnBiometrics.isSensorAvailable();
      if (!available) {
        if (!user_data?.is_passcode_enabled_ind) {
          Alert.alert(
            "Biometric Authentication Unavailable",
            "Your device does not support biometric authentication.",
            [
              {
                text: "OK",
                onPress: () =>
                  navigation.navigate(SCREEN_NAMES.settingScreen, {
                    biometricDisabled: true,
                  }),
              },
            ]
          );
        } else {
          setIsPasscodeModalVisible(true);
        }
      }

      // For iOS devices (FaceID or TouchID)
      if (Platform.OS === "ios") {
        if (
          biometryType === BiometryTypes.FaceID ||
          biometryType === BiometryTypes.TouchID
        ) {
          const result = await rnBiometrics.simplePrompt({
            promptMessage: "Authenticate with Face ID to proceed",
          });
          if (result?.success) {
          } else {
            Alert.alert("Authentication Failed", "Please try again.", [
              { text: "OK", onPress: () => authenticateWithBiometrics() },
            ]);
          }
        }
      }
      // For Android devices (Fingerprint or Face recognition)
      else if (Platform.OS === "android") {
        if (biometryType === BiometryTypes.Biometrics) {
          const result = await rnBiometrics.simplePrompt({
            promptMessage: "Authenticate with biometrics to proceed",
          });
          if (result?.success) {
          } else {
            Alert.alert("Authentication Failed", "Please try again.", [
              { text: "OK", onPress: () => authenticateWithBiometrics() },
            ]);
          }
        }
      }
    } catch (error) {
      console.error("Biometric authentication error:", error);
      Alert.alert(
        "Authentication Error",
        "An error occurred during biometric authentication. Please try again later."
      );
    }
  };
  const handlePasscodeModalClose = () => {
    setIsPasscodeModalVisible(false);
    setPasscode("");
    setPasscodeError("");
  };
  const handlePasscodeDelete = () => {
    setPasscode(passcode?.slice(0, -1));
  };

 
  /**
   * Request File Permissions.
   */
  const requestFilePermissions = async () => {
    let permissionType;
    if (Platform.OS === "android") {
      permissionType = PERMISSIONS.ANDROID.WRITE_EXTERNAL_STORAGE;
    } else if (Platform.OS === "ios") {
      permissionType = PERMISSIONS.IOS.MEDIA_LIBRARY;
    } else {
      return;
    }

    const filePermissionStatus = await check(permissionType);
    if (filePermissionStatus === RESULTS.GRANTED) {
      dispatch(setFilePermission(true));
    } else if (filePermissionStatus === RESULTS.BLOCKED) {
      dispatch(setFilePermission(false));
      showSettingsAlert("File Access");
    } else {
      const fileRequestResult = await request(permissionType);
      dispatch(setFilePermission(fileRequestResult === RESULTS.GRANTED));
    }
  };

  const resetModalFields = () => {
    setEmailAddress("");
    setEmailVerified(false);
    setPhoneVerified(false);
    setPhone("");
    setJobTitle("");
    setCompany("");
    setCity("");
    setAboutMe("");
    setAddress("");
    setPostalCode("");

    setShowEmailOtpInputs(false);
    setShowOtpInputs(false);
    setShowEmailotpModal(false);
    setShowPhoneotpModal(false);
    setIsPhoneAvailable(false);
    setIsEmailIdAvaialable(false);
  };

  const permissionResults = () => {
    dynamicLinks()
      .getInitialLink()
      .then((link: any) => {
        if (link?.url !== "") {
          setLinkCode(link?.url?.substring(link?.url?.indexOf("=") + 1));
          if (link?.url !== undefined) {
            navigation.navigate(SCREEN_NAMES.viewProfile, {
              ProfileID: linkCode,
              id: activeProfile?.profile_id,
              comingFrom: "view",
            });
          }
        }
      })
      .catch((error: any) => {});
  };
  const handleUserFlipAction = () => {
    if (!isProfileFlip) getProfileQRCode();
    else setIsProfileFlip((prevState) => !prevState);
  };

  const handleQRIconPress = () => {
    navigation.navigate({
      name: SCREEN_NAMES.qrScanner,
    });
  };

  const handleProfileClickOption = () => {
    setIsOpen(true);
  };

  const handleMoreOption = () => {
    setIsMoreOptionOpen(true);
  };

  const editProfileHandler = () => {
    setIsOpen(false);
    navigation.navigate(SCREEN_NAMES.updateProfile, {
      id: activeProfile?.antro_id,
    });
  };

  const nameCardChangeHandler = (text: string) => {
    const formattedInput = text.replace(/[^a-zA-Z]/g, "");
    setNameOfCard(formattedInput);
  };

  const handleEmailChange = (text: string) => {
    setEmailAddress(text);
    setShowEmailOtpInputs(false);
    setIsPhoneAvailable(false);
    setIsEmailIdAvaialable(false);
    setEmailVerified(false);
    setIsEmailVerifyDisabled(false);
    emailError && setEmailError("");
  };

  const handlePhoneChange = (text: string) => {
    setShowOtpInputs(false);
    setIsPhoneAvailable(false);
    setIsEmailIdAvaialable(false);
    setPhoneVerified(false);
    setIsPhoneVerifyDisabled(false);
    phoneError && setPhoneError("");
    const formattedInput = text.replace(/[^a-zA-Z0-9]/g, "");
    setPhone(formattedInput);
  };

  // const websiteChangehandler = (text: string) => {
  //   setWebsite(Validations.cleanUrl(text));
  // };

  const addressChangehandler = (text: string) => {
    setAddress(Validations.isValidAddress(text));
  };

  const cityChangehandler = (text: string) => {
    if (text?.startsWith(" ")) {
      return;
    }
    const formattedInput = text.replace(/[^a-zA-Z\s]/g, "");
    setCity(formattedInput);
  };

  const postalcodeChangehandler = (text: string) => {
    const cleanedText = text.replace(/[^0-9]/g, "");
    if (cleanedText === text) {
      setPostalCode(text);
    }
  };

  const aboutChangeHandler = (text: string) => {
    if (text?.startsWith(" ")) {
      return;
    }
    const formattedText = text.replace(/[^a-zA-Z0-9@:,.&-_()\n ]/g, "");
    setAboutMe(formattedText);
  };

  const callResendActionEmail = () => {
    setotpReset(true);
    setemailOtpText("");
    if (Validations.isValidEmail(emailAddress) !== false) {
      checkUserDataAvailability("profile_email", emailAddress);
    } else {
      setShowEmailOtpInputs(false);
      setIsPhoneAvailable(false);
    }
    setTimeout(() => {
      setotpReset(false);
      setemailOtpError(false);
    }, 100);
  };

  const callResendActionPhone = () => {
    setphoneotpReset(true);
    setOtpText("");
    if (phone?.length > 9) {
      checkUserDataAvailability("profile_phone", "+91" + phone);
    } else {
      setShowOtpInputs(false);
      setIsPhoneAvailable(false);
    }
    setTimeout(() => {
      setphoneotpReset(false);
      setOtpError(false);
    }, 100);
  };

  const openNotificationToast = () => {
    navigation.navigate(SCREEN_NAMES.Notification);
  };

  const handleEmailVerify = () => {
    setotpReset(true);
    setemailOtpText("");
    setemailOtpError(false);
    if (Validations.isValidEmail(emailAddress) !== false) {
      checkUserDataAvailability("profile_email", emailAddress);
      setIsEmailVerifyDisabled(true); // Disable the email verify button
      setemailOtpText("");
    } else {
      setShowEmailOtpInputs(false);
      setIsPhoneAvailable(false);
      setIsPhoneVerifyDisabled(false);
    }
  };

  const handlePhoneVerify = () => {
    setphoneotpReset(true);
    setOtpText("");
    setOtpError(false);
    if (phone?.length > 9) {
      checkUserDataAvailability("profile_phone", "+91" + phone);
      setIsPhoneVerifyDisabled(true); // Disable the phone verify button
      setOtpText("");
    } else {
      setShowOtpInputs(false);
      setIsPhoneAvailable(false);
      setIsEmailVerifyDisabled(false);
    }
  };
  const handleInputChange = (
    key: string,
    value: string,
    type: "string" | "integer"
  ) => {
    let newValue = value;
    if (type === "integer") {
      newValue = value?.replace(/[^0-9]/g, "");
    }

    setFormData((prevData) => ({
      ...prevData,
      [key]: newValue,
    }));
  };

  const onSubmit = async () => {
    isSetButtonLoader(true);

    try {
      await updateProfile();
    } catch (error) {
      isSetButtonLoader(false);
      Toast.show({
        description: "An error occurred while updating your details.",
      });
    } finally {
      isSetButtonLoader(false);
    }
  };
  /**
   *  API calling methods
   */

  const handlePasscodeChange = async (key: string) => {
    setPasscodeError("");
    if (passcode?.length < 6) {
      setPasscode(passcode + key);
    }
    if (passcode?.length === 5) {
      const enteredpasscode = passcode + key;
      await apiService
        .post({
          endPoint:
            Configuration.BaseURL + Configuration.EndPoints.VerifyPasscode,
          payload: { username: user_data?.username, passcode: enteredpasscode },
          withCredentials: false,
        })
        .then((response) => {
          if (response?.status === 200) {
            setIsPasscodeModalVisible(false);
          }
        })
        .catch((error: any) => {
          setPasscodeError(error?.response?.data?.message);
          setPasscode("");
          if (!error?.response?.data?.errors?.is_passcode_enabled_ind) {
            dispatch(
              updateUserDataField({
                field: "is_passcode_enabled_ind",
                value: error.response.data.errors.is_passcode_enabled_ind,
              })
            );
            handlePasscodeModalClose();
            if (user_data?.is_password_save_ind) {
              dispatch(setIsUserLoggedOut(true));
              navigation.navigate(SCREEN_NAMES.sessionScreen);
            } else {
              resetNavigationFlow();
            }
          } else {
            setTimeout(() => {
              setPasscode("");
            }, 2000);
          }
          if (error?.response?.status == 401) {
            handleTokenExpiry(navigation);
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
    }
  };
  const fetchUserDetails = async () => {
    if (comingFrom == "otpScreen" || comingFrom == "camera") {
      setIsLoading(true);
    }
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
        setIsLoading(false);
        if (response.status === 200) {
          const userData = response?.data?.data;
          setOriginalData({
            fullName: userData?.full_name,
            userName: userData?.username,
            profileImage: userData?.image,
          });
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
            description: t("Texts.Common.ErrorMessage"),
          });
        }
      });
  };
  const getProfiles = async () => {
    if (comingFrom == "otpScreen" || comingFrom == "camera") {
      setIsLoading(true);
    }
    await apiService
      .get({
        endPoint: `${Configuration.BaseURL}${Configuration.EndPoints.Profiles}`,
        withCredentials: true,
      })
      .then((response: any) => {
        setRefreshing(false);
        setIsLoading(false);
        if (response.status == 200) {
          const activeProfileLocal = response?.data?.data?.find(
            (item: Profile) => {
              return item.Profile_Verification?.is_active_profile_ind == true;
            }
          );
          setProfileList(response?.data?.data);
          dispatch(setActiveProfile(activeProfileLocal));
          setPercentage(activeProfileLocal?.completion_percentage);
        } else {
          setRefreshing(false);
          setIsLoading(false);
        }
      })
      .catch((error: any) => {
        setRefreshing(false);
        setIsLoading(false);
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

  const getVerificationStatus = async () => {
    await apiService
      .get({
        endPoint: `${Configuration.BaseURL}${Configuration.EndPoints.GetFinalVerification}`,
        withCredentials: true,
      })
      .then(
        (response: {
          status: number;
          data: { Status: string; access: any; refresh: any; user_data: any };
        }) => {
          setRefreshing(false);
          setIsLoading(false);
          if (response.status == 200) {
            if (response?.data?.Status == "success") {
              setImmediate(() => {
                dispatch(setAccessToken(response?.data?.access));
                dispatch(setRefreshToken(response?.data?.refresh));
                dispatch(setUserData(response?.data?.user_data));
                getProfiles();
              });
            }
          } else {
            setRefreshing(false);
            setIsLoading(false);
          }
        }
      )
      .catch((error: any) => {
        setRefreshing(false);
        setIsLoading(false);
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

  const updateActiveProfile = async (id: number) => {
    setIsLoading(true);
    await apiService
      .post({
        endPoint: `${Configuration.BaseURL}${Configuration.EndPoints.ActiveProfile}${id}/`,
        withCredentials: true,
        payload: {},
      })
      .then((response: any) => {
        if (response.status == 200) {
          setIsLoading(false);
          dispatch(setActiveProfile(response.data));
          getProfiles();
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
            description: t("Texts.Common.ErrorMessage"),
          });
        }
      });
  };

  const toggleProfileLikeStatus = async ({
    isLiked,
    profileId,
  }: {
    isLiked: boolean;
    profileId: string;
  }) => {
    const endpoint = `${Configuration.BaseURL}${Configuration.EndPoints.ProfileLikes}`;
    const url = isLiked
      ? `${endpoint}${activeProfile?.profile_id}/${profileId}/`
      : endpoint;

    const config = {
      withCredentials: true,
      payload: {
        base_profile_fk: activeProfile?.profile_id,
        other_profile_fk: profileId,
      },
    };

    try {
      setIsLoading(true);
      const response = isLiked
        ? await apiService.delete({ endPoint: url, ...config })
        : await apiService.post({ endPoint: url, ...config });

      if (response.status === 200 || response.status === 201) {
        getProfiles(); // ✅ refresh or re-fetch profiles
      }
    } catch (error: any) {
      if (error?.response?.status === 401) {
        handleTokenExpiry(navigation);
      } else if (error?.response?.status === 400) {
        Toast.show({
          description: JSON.stringify(error?.response?.data?.message),
        });
      } else {
        Toast.show({ description: t("Texts.Common.ErrorMessage") });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const getProfileQRCode = async () => {
    await apiService
      .get({
        endPoint: `${Configuration.BaseURL}${Configuration.EndPoints.GetQRCode}${activeProfile?.profile_id}/`,
        withCredentials: true,
      })
      .then((response: any) => {
        setIsLoading(false);
        if (response?.status == 200) {
          setIsProfileFlip((prevState) => !prevState);
          setQRDetails(response?.data?.data);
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
            description: t("Texts.Common.ErrorMessage"),
          });
        }
      });
  };

  const checkUserDataAvailability = async (type: string, value: string) => {
    let endpoint = `${Config.EndPoints.DataExistingCheck}?type=${type}&value=${value}`;
    if (type == "profile_phone") {
      endpoint = `${
        Config.EndPoints.DataExistingCheck
      }?type=${type}&value=${encodeURIComponent(value)}`;
    }
    await apiService
      .get({
        endPoint: `${Config.BaseURL}${endpoint}`,
        withCredentials: true,
      })
      .then((response) => {
        if (response?.status == 200) {
          const isVerifiedLocal = response?.data?.data?.is_verified ?? false;

          if (response?.data?.data?.data_available) {
            if (type == "profile_phone") {
              if (isVerifiedLocal) {
                setShowOtpInputs(false);
                setPhoneVerified(true);
              } else {
                setShowOtpInputs(true);
                setIsPhoneAvailable(false);
                setPhoneVerified(false);
              }
              updateProfileData("phone", value, isVerifiedLocal);
            }
            if (type == "profile_email") {
              if (isVerifiedLocal) {
                setShowEmailOtpInputs(false);
                setEmailVerified(true);
              } else {
                setShowEmailOtpInputs(true);
                setIsEmailIdAvaialable(false);
                setEmailVerified(false);
              }
              updateProfileData("email", value, isVerifiedLocal);
            }
          } else {
            if (type == "profile_phone") {
              setIsPhoneAvailable(true);
              setShowOtpInputs(false);
            }
            if (type == "profile_email") {
              setIsEmailIdAvaialable(true);
              setShowEmailOtpInputs(false);
            }
          }
        } else {
          Toast.show({ description: response?.data?.data?.message });
          setIsPhoneAvailable(false);
          setShowOtpInputs(false);
          setIsEmailIdAvaialable(false);
          setShowEmailOtpInputs(false);
        }
      })
      .catch((error) => {
        setIsPhoneAvailable(false);
        setShowOtpInputs(false);
        setIsEmailIdAvaialable(false);
        setShowEmailOtpInputs(false);
        if (error?.response?.status == 401) {
          handleTokenExpiry(navigation);
        } else if (error?.response?.status == 400) {
          Toast.show({ description: error?.data?.data?.message });
        } else {
          Toast.show({
            description: t("Texts.Common.ErrorMessage"),
          });
        }
      });
  };

  const updateProfileData = async (
    type?: string,
    value?: string,
    isVerified?: boolean
  ) => {
    let payload: any = null;
    if (type == "email") {
      payload = {
        profile_id: activeProfile?.profile_id,
        email: !emailVerified ? value : "",
      };
    } else if (type == "phone") {
      payload = {
        profile_id: activeProfile?.profile_id,
        phone_number: !phoneVerified && phone.length > 9 ? value : "",
      };
    }
    await apiService
      .patch({
        endPoint: `${Config.BaseURL}${Config.EndPoints.CreateProfile}`,
        withCredentials: true,
        payload: payload,
      })
      .then((response: { status: number }) => {
        if (response?.status == 200) {
          if (type == "phone") {
            if (isVerified === false) {
              setShowOtpInputs(true);
              setOtpError(false);
              setIsPhoneAvailable(false);
            }
          } else if (type == "email") {
            if (isVerified === false) {
              setShowEmailOtpInputs(true);
              setemailOtpError(false);
              setIsEmailIdAvaialable(false);
            }
          }
        } else {
          if (type == "phone") {
            setShowOtpInputs(false);
            setOtpError(false);
            setIsPhoneAvailable(false);
            setOtpText("");
          } else if (type == "email") {
            setShowEmailOtpInputs(false);
            setemailOtpError(false);
            setIsEmailIdAvaialable(false);
            setemailOtpText("");
          }
        }
      })
      .catch((error) => {
        setShowOtpInputs(false);
        setOtpError(false);
        setIsPhoneAvailable(false);
        setOtpText("");
        setShowEmailOtpInputs(false);
        setemailOtpError(false);
        setIsEmailIdAvaialable(false);
        setemailOtpText("");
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

  const verifyProfileOTP = async (type?: string) => {
    setLoader(true);
    const payload = {
      id: activeProfile?.profile_id,
      otp: type == "phone" ? Number(otpText) : Number(emailotpText),
      type: type,
    };
    await apiService
      .post({
        endPoint: `${Config.BaseURL}${Config.EndPoints.VerifyProfileOTP}`,
        withCredentials: true,
        payload: payload,
      })
      .then((response: { status: number }) => {
        setLoader(false);
        if (response?.status == 200) {
          if (type == "phone") {
            setShowPhoneotpModal(true);
            setShowOtpInputs(false);
            setPhoneVerified(true);
            setOtpText("");
            setShowEmailOtpInputs(false);
            setemailOtpError(false);
            setShowEmailotpModal(false);
            setIsEmailIdAvaialable(false);
            setotpReset(true);
            setTimeout(() => {
              setShowPhoneotpModal(false);
            }, 2000);
          }
          if (type == "email") {
            setShowEmailotpModal(true);
            setEmailVerified(true);
            setShowOtpInputs(false);
            setemailOtpText("");
            setShowEmailOtpInputs(false);
            setemailOtpError(false);
            setIsEmailIdAvaialable(false);
            setphoneotpReset(true);
            setTimeout(() => {
              setShowEmailotpModal(false);
            }, 2000);
          }
        } else {
          setLoader(false);
          if (type == "phone") {
            setOtpError(true);
          }
          if (type == "email") {
            setemailOtpError(true);
          }
        }
      })
      .catch((error) => {
        setLoader(false);
        if (type == "email") {
          setShowEmailOtpInputs(true);
          setemailOtpError(true);
          setotpReset(true);
          setemailOtpText("");
        }
        if (type == "phone") {
          setShowOtpInputs(true);
          setOtpError(true);
          setphoneotpReset(true);
          setOtpText("");
        }
        if (error?.response?.status == 401) {
          handleTokenExpiry(navigation);
        } else if (error?.response?.status == 400) {
        } else {
          Toast.show({
            description: t("Texts.Common.ErrorMessage"),
          });
        }
      });
  };

  const updateProfile = async () => {
    const updatedProfileData = Object?.fromEntries(
      Object?.entries(formData)?.filter(([_, value]) => {
        if (typeof value === "string") {
          return value?.trim()?.length > 0;
        }

        if (typeof value === "number") {
          return value > 0;
        }
        return false;
      })
    );

    const allParams = {
      profile_id: activeProfile?.profile_id,
      about: aboutMe,
      address: address,
      city: city,
      country: "IN",
      postal_code: postalCode,
      profile_created: true,
      profile_data: updatedProfileData,
    };
    const params = {
      ...Object.fromEntries(
        Object.entries(allParams)?.filter(
          ([key, value]) =>
            value !== null && value !== undefined && value !== ""
        )
      ),
      profile_created: true,
    };
    await apiService
      .patch({
        endPoint: `${Config.BaseURL}${Config.EndPoints.CreateProfile}`,
        withCredentials: true,
        payload: params,
      })
      .then((response: { status: number }) => {
        setIsLoading(false);
        if (response?.status == 200) {
          setShowProfileModal(false);
          resetModalFields();
          getProfiles();
        } else {
          setIsLoading(false);
        }
      })
      .catch((error: any) => {
        setIsLoading(false);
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
   * UI methods implementations
   */
  const renderPasscodeModal = () => {
    return (
      <Modal1
        visible={isPasscodeModalVisible}
        animationType="slide"
        transparent={true}
      >
        <View style={styles.fullScreenModalContainer}>
          <View style={styles.fullScreenModalContent}>
            <Text style={styles.passcodeTitle}>
              {t("Texts.Session.Passcode")}
            </Text>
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
      </Modal1>
    );
  };

  const renderProfileCompleteModal = () => {
    const hasPhoneNumber = activeProfile?.phone_number ? true : false;
    return (
      <Modal1
        visible={showProfileModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => {
          setShowProfileModal(false);
          resetModalFields();
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <ScrollView
              contentContainerStyle={styles.modalChild}
              showsVerticalScrollIndicator={false}
            >
              <>
                <TouchableOpacity
                  onPress={() => {
                    setShowProfileModal(false);
                    resetModalFields();
                  }}
                  style={styles.closeButton}
                >
                  <Close_New />
                </TouchableOpacity>

                <Text style={styles.completeProfile}>
                  {t("Texts.Home.CompleteProfile")}
                </Text>

                {activeProfile?.name_nn == null && (
                  <TextInput
                    mode="outlined"
                    label={t("Texts.CreateProfile.NameLabel")}
                    value={nameOfCard}
                    onChangeText={nameCardChangeHandler}
                    maxLength={30}
                    placeholderTextColor={appColor.placeHolder}
                    outlineColor={appColor.placeHolder}
                    activeOutlineColor={appColor.primary_new}
                    style={styles.nameInput}
                    outlineStyle={styles.emailInputMargin}
                  />
                )}

                {(activeProfile?.email == null || activeProfile?.email == "") &&
                  !activeProfile?.Profile_Verification
                    ?.is_email_verified_ind && (
                    <>
                      <EmailInput
                        placeholder={t("Texts.CreateProfile.EmailAddress")}
                        style={styles.phoneInput}
                        textStyle={styles.textStyle}
                        emailAddress={emailAddress}
                        onChange={handleEmailChange}
                        errorMessage={emailError && emailError}
                        isVerified={emailVerified}
                        isReadOnly={false}
                        keyboardType={"email-address"}
                        maxLength={50}
                        containerStyle={styles.containerStyle}
                        onVerifyPress={handleEmailVerify}
                        isVerifyDisabled={isEmailVerifyDisabled} // Pass the disabled state to the componen
                        isFocused={true}
                      />
                      {isEmailAvaialable && (
                        <Text style={styles.errorText}>
                          {t("Texts.CreateProfile.EmailAvailable")}
                        </Text>
                      )}
                      {showEmailOtpInputs && (
                        <View style={styles.phoneVerifyContainer}>
                          <View style={styles.phoneVerifyTextContainer}>
                            <Text style={styles.otpVerifyText}>
                              {t("Texts.AdditionalDetails.OTPMobile")}
                            </Text>
                            <OTPTextInput
                              textInputStyle={styles.otpInput}
                              inputCount={4}
                              handleTextChange={(otp: string) => {
                                setemailOtpText(otp);
                                setemailOtpError(false);
                                setIsEmailIdAvaialable(false);
                              }}
                              reset={otpReset}
                              setReset={setotpReset}
                              otpValue={emailotpText}
                            />
                            {emailOtpError && (
                              <Text style={styles.errorText}>
                                {t("Texts.AdditionalDetails.InvalidOTP")}
                              </Text>
                            )}
                            <View style={styles.resend}>
                              <Text style={styles.receiveStyle}>
                                {t("Texts.AdditionalDetails.ReceivedCode")}
                              </Text>
                              <TouchableOpacity onPress={callResendActionEmail}>
                                <Text style={styles.resendLink}>
                                  {t("Texts.AdditionalDetails.Resend")}
                                </Text>
                              </TouchableOpacity>
                            </View>
                            <Button
                              text={t("Texts.AdditionalDetails.Continue")}
                              style={styles.continueButton}
                              disabled={emailotpText?.length !== 4}
                              loader={loader}
                              onPress={() => {
                                verifyProfileOTP("email");
                              }}
                            />
                          </View>
                        </View>
                      )}
                    </>
                  )}
                {hasPhoneNumber ||
                  (!activeProfile?.Profile_Verification
                    ?.is_phone_verified_ind && (
                    <>
                      <PhoneInputNomal
                        style={styles.phoneInput}
                        textStyle={styles.textStyle}
                        phoneNumber={phone}
                        onChange={handlePhoneChange}
                        errorMessage={phoneError && phoneError}
                        isVerified={phoneVerified}
                        placeholder={t("Texts.CreateProfile.PhoneNumber")}
                        containerStyle={styles.phoneContainerStyle}
                        keyboardType={"number-pad"}
                        maxLength={10}
                        onVerifyPress={handlePhoneVerify}
                        isVerifyDisabled={isPhoneVerifyDisabled} // Pass the disabled state to the component
                        isFocused={true}
                      />
                      {isPhoneAvailable && (
                        <Text style={styles.otpText}>
                          {t("Texts.CreateProfile.PhoneAvailable")}
                        </Text>
                      )}
                      {showOtpInputs && (
                        <View style={styles.phoneVerifyContainer}>
                          <View style={styles.phoneVerifyTextContainer}>
                            <Text style={styles.otpVerifyText}>
                              {t("Texts.AdditionalDetails.OTPMobile")}
                            </Text>
                            <OTPTextInput
                              textInputStyle={styles.otpInput}
                              inputCount={4}
                              handleTextChange={(otp: string) => {
                                setOtpText(otp);
                                setOtpError(false);
                                setIsPhoneAvailable(false);
                              }}
                              reset={phoneotpReset}
                              setReset={setphoneotpReset}
                              otpValue={otpText}
                            />
                            {OtpError && (
                              <Text style={styles.otpError}>
                                {t("Texts.AdditionalDetails.InvalidOTP")}
                              </Text>
                            )}
                            <View style={styles.resend}>
                              <Text style={styles.receiveStyle}>
                                {t("Texts.AdditionalDetails.ReceivedCode")}
                              </Text>
                              <TouchableOpacity onPress={callResendActionPhone}>
                                <Text style={styles.resendLink}>
                                  {t("Texts.AdditionalDetails.Resend")}
                                </Text>
                              </TouchableOpacity>
                            </View>
                            <Button
                              text={t("Texts.AdditionalDetails.Continue")}
                              style={styles.continueButton}
                              disabled={otpText?.length !== 4}
                              loader={loader}
                              onPress={() => {
                                verifyProfileOTP("phone");
                              }}
                            />
                          </View>
                        </View>
                      )}
                    </>
                  ))}
                {activeProfile?.profile_data
                  ?.filter((field: ProfileField) => field?.value === "")
                  .map((field: ProfileField) => (
                    <TextInput
                      key={field?.key}
                      mode="outlined"
                      label={field?.optional ? field?.name : `${field.name} *`}
                      value={formData[field?.key] || ""}
                      onChangeText={(text) =>
                        handleInputChange(field?.key, text, field?.type)
                      }
                      maxLength={field?.type === "integer" ? 2 : 50}
                      placeholderTextColor={appColor.placeHolder}
                      outlineColor={appColor.placeHolder}
                      activeOutlineColor={appColor.primary_new}
                      outlineStyle={styles.emailInputMargin}
                      style={styles.input}
                      keyboardType={
                        field?.type === "integer" ? "number-pad" : "default"
                      }
                    />
                  ))}

                {activeProfile?.about == null &&
                  !activeProfile?.Profile_Verification?.is_corporate_ind && (
                    <TextInput
                      mode="outlined"
                      multiline={true}
                      label={t("Texts.ViewProfile.About")}
                      value={aboutMe}
                      onChangeText={aboutChangeHandler}
                      maxLength={100}
                      placeholderTextColor={appColor.placeHolder}
                      outlineColor={appColor.placeHolder}
                      activeOutlineColor={appColor.primary_new}
                      style={{
                        ...styles.input,
                        height: normalize(75),
                      }}
                      outlineStyle={{
                        ...styles.emailInputMargin,
                        height: normalize(80),
                      }}
                    />
                  )}
                {/* {activeProfile?.website == null &&
              !activeProfile?.Profile_Verification?.is_corporate_ind && (
                <TextInput
                  mode="outlined"
                  label={Texts.CreateBusiness.WebsiteLabel}
                  placeholder={Texts.CreateBusiness.WebsiteLabel}
                  value={website}
                  onChangeText={websiteChangehandler}
                  maxLength={50}
                  placeholderTextColor={appColor.placeHolder}
                  outlineColor={appColor.placeHolder}
                  activeOutlineColor={appColor.primary_new}
                  style={styles.input}
                  outlineStyle={styles.emailInputMargin}
                />
              )} */}
                {activeProfile?.address == null &&
                  !activeProfile?.Profile_Verification?.is_corporate_ind && (
                    <TextInput
                      mode="outlined"
                      label={t("Texts.CreateBusiness.Address")}
                      value={address}
                      onChangeText={addressChangehandler}
                      maxLength={50}
                      placeholderTextColor={appColor.placeHolder}
                      outlineColor={appColor.placeHolder}
                      activeOutlineColor={appColor.primary_new}
                      style={styles.input}
                      outlineStyle={styles.emailInputMargin}
                    />
                  )}

                {activeProfile?.city == null &&
                  !activeProfile?.Profile_Verification?.is_corporate_ind && (
                    <TextInput
                      mode="outlined"
                      label={t("Texts.CreateBusiness.City")}
                      value={city}
                      onChangeText={cityChangehandler}
                      maxLength={30}
                      placeholderTextColor={appColor.placeHolder}
                      outlineColor={appColor.placeHolder}
                      activeOutlineColor={appColor.primary_new}
                      style={styles.input}
                      outlineStyle={styles.emailInputMargin}
                    />
                  )}

                {activeProfile?.postal_code == null &&
                  !activeProfile?.Profile_Verification?.is_corporate_ind && (
                    <TextInput
                      mode="outlined"
                      label={t("Texts.CreateBusiness.ZIP")}
                      keyboardType="number-pad"
                      value={postalCode?.toString()}
                      onChangeText={postalcodeChangehandler}
                      maxLength={6}
                      placeholderTextColor={appColor.placeHolder}
                      outlineColor={appColor.placeHolder}
                      activeOutlineColor={appColor.primary_new}
                      style={styles.input}
                      outlineStyle={styles.emailInputMargin}
                    />
                  )}

                <View style={styles.spacer} />
                <Button
                  text={t("Texts.Home.Submit")}
                  style={styles.continueButtonMain}
                  loader={isButtonLoader}
                  onPress={onSubmit}
                  disabled={btnDisabled}
                />
              </>
            </ScrollView>
          </View>
        </View>
      </Modal1>
    );
  };

  return (
    <SafeAreaView style={styles.safeAreaContainer}>
      <View style={styles.safeAreaMain}>
        <View style={styles.container}>
          <HeaderSection
            activeProfile={activeProfile}
            handleQRIconPress={handleQRIconPress}
            openNotificationToast={openNotificationToast}
            handleMoreOption={handleMoreOption}
            imageData={
              user_data?.image !== originalData?.profileImage
                ? originalData?.profileImage
                : user_data?.image
            }
            notificationCount={notificationCount}
          />
          <UserNameSection user_data={originalData} />
          <ScrollView
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
            }
          >
            <ProfileCard
              profileData={activeProfile}
              isProfileFlip={isProfileFlip}
              percentage={percentage}
              qrDetails={qrDetails}
              navigation={navigation}
              opacityAnimation={opacityAnimation}
              handleUserFlipAction={handleUserFlipAction}
              handleToggleLike={(isLiked: any) =>
                toggleProfileLikeStatus({
                  isLiked,
                  profileId: activeProfile?.profile_id,
                })
              }
              handleProfileClickOption={handleProfileClickOption}
              setShowProfileModal={setShowProfileModal}
            />
          </ScrollView>
        </View>
        {/* Bottom sheet for Active user Profile */}
        <ProfileActionSheet
          isOpen={isOpen}
          onClose={() => setIsOpen(false)}
          navigation={navigation}
          activeProfile={activeProfile}
          editProfileHandler={editProfileHandler}
        />
        {/* Bottom sheet for moreOption list */}
        <ProfileListActionSheet
          isOpen={isMoreOptionOpen}
          onClose={() => setIsMoreOptionOpen(false)}
          profileList={profileList}
          updateActiveProfile={updateActiveProfile}
          navigation={navigation}
        />
        {/* modal for incomplete fileds */}
        {renderProfileCompleteModal()}
        <SuccessPopup
          isModalVisible={showPhoneotpModal}
          message={t("Texts.AdditionalDetails.Verified_PHONE_MSG")}
        />
        {/* Email Success Popup */}
        <SuccessPopup
          isModalVisible={showEmailotpModal}
          message={t("Texts.AdditionalDetails.Verified_EMAIL_MSG")}
        />
        <Loader visible={isLoading} />
      </View>
      {/* modal for passcode */}
      {renderPasscodeModal()}
      <FooterNavbar />
    </SafeAreaView>
  );
};

export default Home;
