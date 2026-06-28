import React, { useEffect, useRef, useState } from "react";
import {
  CameraOptions,
  launchCamera,
  launchImageLibrary,
} from "react-native-image-picker";
import { Divider, KeyboardAvoidingView, Toast } from "native-base";
import { RESULTS } from "react-native-permissions";
import {
  Platform,
  SafeAreaView,
  TouchableOpacity,
  View,
  ScrollView,
  BackHandler,
  Keyboard,
  I18nManager,
} from "react-native";
import axios from "axios";
import { useFocusEffect } from "@react-navigation/native";
import { TextInput } from "react-native-paper";
import { Camera } from "expo-camera";
import { useSelector } from "react-redux";
import RNOtpVerify from "react-native-otp-verify";
import ImagePicker from "react-native-image-crop-picker";
import FastImage from "react-native-fast-image";
import Geolocation from "@react-native-community/geolocation";
import { useTranslation } from "react-i18next";
import { Image } from "react-native-compressor";
import { Dropdown } from "react-native-element-dropdown";

// local imports
import {
  Text,
  BaseView,
  Button,
  ActionSheet,
  OTPTextInput,
} from "../../components";
import { SCREEN_NAMES } from "../../constants";
import { appColor } from "../../constants/colors";
import { styles } from "./styles";
import { Validations } from "../../utils/validation";
import { Close_New, CameraIcon, ErrorIcon, Success } from "../../assets/svg";
import { openAppSettings } from "../../utils";
import { Config } from "../../api/config";
import EmailInput from "../../components/EmailInput";
import Modal from "../../components/modal";
import { store } from "../../redux/store";
import PhoneInputNomal from "../../components/PhoneInputNomal";
import { apiService } from "../../api/apiservice";
import { CreateProfileProps, UserImage } from "./ICreateProfileInterface";
import { normalize } from "../../utils/normalize";
import { handleTokenExpiry } from "../../utils/functions";

// Component definition
const CreateProfile: React.FC<CreateProfileProps> = ({ navigation, route }) => {
  const { t } = useTranslation();
  const { comingFrom } = route?.params || {};
  const { user_data, access } = useSelector((state: any) => state.login);
  const isOrganisationEmpty =
    !user_data?.organisation ||
    Object.keys(user_data?.organisation).length === 0;
  const [loader, setLoader] = useState<boolean>(false);
  const [phoneLoader, setPhoneLoader] = useState(false);
  const [emailLoader, setEmailLoader] = useState(false);
  const [isButtonLoader, isSetButtonLoader] = useState<boolean>(false);
  const [btnDisabled, setBtnDisabled] = useState<boolean>(true);
  const [userImage, setUserImage] = useState<UserImage>({
    uri: "",
    fileName: "",
    type: "",
  });
  const [tempUserId, setTempUserid] = useState<string>("");

  const [profilePictureError, setProfilePictureError] =
    useState<boolean>(false);
  const [aliasName, setAliasName] = useState("");
  const [emailAddress, setEmailAddress] = useState<string>("");
  const [emailError, setEmailError] = useState<string>("");
  const [aboutMe, setAboutMe] = useState<string>("");
  const [aboutError, setAboutError] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [cameraPermission, setCameraPermission] = useState(false);

  const [phone, setPhone] = useState<string>("");
  const [phoneError, setPhoneError] = useState<string>("");
  const [otpText, setOtpText] = useState<string>("");
  const [showOtpInputs, setShowOtpInputs] = useState<boolean>(false);
  const [OtpError, setOtpError] = useState<boolean>(false);
  const [showPhoneotpModal, setShowPhoneotpModal] = useState<boolean>(false);
  const [phoneVerified, setPhoneVerified] = useState<boolean>(false);
  const [isPhoneAvailable, setIsPhoneAvailable] = useState<boolean>(false);

  const [emailotpText, setemailOtpText] = useState<string>("");
  const [showEmailOtpInputs, setShowEmailOtpInputs] = useState<boolean>(false);
  const [emailOtpError, setemailOtpError] = useState<boolean>(false);
  const [showEmailotpModal, setShowEmailotpModal] = useState<boolean>(false);
  const [emailVerified, setEmailVerified] = useState<boolean>(false);
  const [isEmailAvaialable, setIsEmailIdAvaialable] = useState<boolean>(false);
  const [showImageError, setShowImageError] = useState<boolean>(false);
  const [otpReset, setotpReset] = useState<boolean>(false);
  const [phoneotpReset, setphoneotpReset] = useState<boolean>(false);
  const [cameraResult, setCameraResult] = useState<string>("");
  const [showImageOptions, setShowImageOptions] = useState<boolean>(false);
  const [isEmailVerifyDisabled, setIsEmailVerifyDisabled] = useState(false);
  const [isPhoneVerifyDisabled, setIsPhoneVerifyDisabled] = useState(false);
  const [currentLocation, setCurrentLocation] = useState({
    latitude: "",
    longitude: "",
  });
  const [fields, setFields] = useState({
    categories: [],
    subcategories: [],
    selectedCategory: null,
    selectedSubcategory: null,
    inputFields: [],
  });
  const [focusedField, setFocusedField] = useState<string | null>(null);

  const aliasInputRef = useRef<any>(null);
  const emailInputRef = useRef<any>(null);
  const phoneInputRef = useRef<any>(null);
  const aboutInputRef = useRef<any>(null);

  useEffect(() => {
    if (aliasName?.length > 2) {
      fetchCategories();
    }
  }, [aliasName]);

  useEffect(() => {
    Geolocation.getCurrentPosition((position) => {
      const currentLongitude = JSON.stringify(position.coords.longitude);
      const currentLatitude = JSON.stringify(position.coords.latitude);
      setCurrentLocation({
        latitude: currentLatitude,
        longitude: currentLongitude,
      });
    });
  }, []);
  useFocusEffect(
    React.useCallback(() => {
      const isAliasValid = aliasName?.length > 2;
      const isEmailValid = emailAddress === "" || emailVerified;
      const isPhoneValid = phone === "" || phoneVerified || phone?.length > 9;

      if (
        isAliasValid &&
        isEmailValid &&
        isPhoneValid &&
        fields?.selectedCategory !== null &&
        fields?.selectedSubcategory !== null &&
        ((emailAddress !== "" && emailVerified) ||
          (phone !== "" && phoneVerified))
      ) {
        setBtnDisabled(false);
      } else {
        setBtnDisabled(true);
      }
    }, [
      aliasName,
      userImage,
      emailAddress,
      phone,
      emailVerified,
      phoneVerified,
      fields,
    ])
  );
  useEffect(() => {
    if (aliasName?.length <= 2) {
      setShowEmailOtpInputs(false), setShowOtpInputs(false);
      setIsPhoneAvailable(false);
      setIsEmailIdAvaialable(false);
      setEmailAddress("");
      setFields({
        categories: [],
        subcategories: [],
        selectedCategory: null,
        selectedSubcategory: null,
        inputFields: [],
      });
      setPhone("");
    }
  }, [aliasName]);
  useEffect(() => {
    const backAction = () => {
      navigation.goBack();
      setShowOtpInputs(false);
      setShowEmailOtpInputs(false);
      setIsPhoneAvailable(false);
      setIsEmailIdAvaialable(false);
      return true;
    };
    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      backAction
    );
    return () => backHandler.remove();
  }, [navigation]);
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
  const blurAllInputs = () => {
    aliasInputRef.current?.blur();
    emailInputRef.current?.blur();
    phoneInputRef.current?.blur();
    aboutInputRef.current?.blur();
    Keyboard.dismiss();
  };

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

  const checkPermissions = async () => {
    try {
      const { status } = await Camera.requestCameraPermissionsAsync();
      if (status === "granted") {
        setCameraResult(status);
        setShowImageOptions(true);
      } else if (status === "denied") {
        setCameraPermission(false);
        Toast.show({
          description:
            "Camera permission denied. Please enable it from settings.",
        });
        openAppSettings();
      } else {
        setCameraPermission(false);
      }
    } catch (error) {
      console.error("Error checking camera permission:", error);
      Toast.show({
        description: "An error occurred while checking permissions.",
      });
    }
  };

  const invokeLaunchCamera = () => {
    setProfilePictureError(false);
    if (aliasName?.length < 2) {
      Toast.show({
        description: "Please enter your alias name first",
      });
    } else {
      if (cameraResult !== RESULTS.GRANTED) {
        checkPermissions();
      } else {
        setShowImageOptions(true);
      }
    }
  };

  const showCamera = () => {
    const options: CameraOptions = {
      mediaType: "photo",
      cameraType: "front",
      quality: 1,
      includeBase64: true,
      includeExtra: true,
    };
    launchCamera(options)
      .then(async (res: any) => {
        const details = res?.assets[0];
        if (details?.fileSize > 5 * 1024 * 1024) {
          const compressedImage = await Image.compress(details?.uri);
          // await ImagePicker.openCropper({
          //   path: compressedImage,
          //   width: 300,
          //   height: 300,
          //   cropping: true,
          //   hideBottomControls: true,
          //   freeStyleCropEnabled: true,
          //   cropperCircleOverlay: true,
          //   mediaType: "photo",
          // }).then((croppedImage: any) => {
          // setUserImage({
          //   uri: croppedImage?.path,
          //   fileName: croppedImage?.filename,
          //   type: croppedImage?.mime,
          // });
          setUserImage({
            uri: compressedImage,
            fileName: details?.fileName,
            type: details?.type,
          });
          // });
        } else {
          // await ImagePicker.openCropper({
          //   path: details.uri,
          //   width: 300,
          //   height: 300,
          //   cropping: true,
          //   hideBottomControls: true,
          //   freeStyleCropEnabled: true,
          //   cropperCircleOverlay: true,
          //   mediaType: "photo",
          // }).then((croppedImage: any) => {
          // setUserImage({
          //   uri: croppedImage?.path,
          //   fileName: croppedImage?.filename,
          //   type: croppedImage?.mime,
          // });
          setUserImage({
            uri: details?.uri,
            fileName: details?.fileName,
            type: details?.type,
          });
          // });
        }
      })
      .catch((error) => {
        setLoader(false);
      });
  };

  const uploadFromGallery = () => {
    const options: CameraOptions = {
      mediaType: "photo",
      quality: 1,
      includeBase64: true,
      includeExtra: true,
    };
    launchImageLibrary(options)
      .then(async (response: any) => {
        if (response?.didCancel) {
          // Toast.show({ description: "User canceled image picker" });
        } else if (response?.error) {
          Toast.show({
            description: "Error while uploading image from gallery.",
          });
        } else if (response?.assets && response?.assets?.length > 0) {
          const details = response?.assets[0];

          if (details?.fileSize > 5 * 1024 * 1024) {
            const compressedImage = await Image.compress(details?.uri);
            // await ImagePicker.openCropper({
            //   path: compressedImage,
            //   width: 300,
            //   height: 300,
            //   cropping: true,
            //   hideBottomControls: true,
            //   freeStyleCropEnabled: true,
            //   cropperCircleOverlay: true,
            //   mediaType: "photo",
            // }).then((croppedImage: any) => {
            // setUserImage({
            //   uri: croppedImage?.path,
            //   fileName: croppedImage?.filename,
            //   type: croppedImage?.mime,
            // });
            setUserImage({
              uri: compressedImage,
              fileName: details.fileName,
              type: details.type,
            });
            // });
          } else {
            // await ImagePicker.openCropper({
            //   path: details.uri,
            //   width: 300,
            //   height: 300,
            //   cropping: true,
            //   hideBottomControls: true,
            //   freeStyleCropEnabled: true,
            //   cropperCircleOverlay: true,
            //   mediaType: "photo",
            // }).then((croppedImage: any) => {
            //   setUserImage({
            //     uri: croppedImage?.path,
            //     fileName: croppedImage?.filename,
            //     type: croppedImage?.mime,
            //   });
            setUserImage({
              uri: details.uri,
              fileName: details.fileName,
              type: details.type,
            });
            // });
          }
        }
      })
      .catch((error) => {
        setLoader(false);
      });
  };
  const removeImage = () => {
    setUserImage({ uri: "", fileName: "", type: "" });
    setShowImageOptions(false);
  };

  const aliasCardChangeHandler = (text: string) => {
    const cleanedText = text.replace(/[^a-zA-Z\s]/g, "")?.replace(/^\s+/, "");
    setAliasName(cleanedText);
  };

  const aboutChangeHandler = (text: string) => {
    const formattedText = text.replace(/[^a-zA-Z0-9@:,.&-_()\n ]/g, "");
    setAboutMe(formattedText);
    setAboutError(false);
  };
  const btnContinueHandler = async () => {
    isSetButtonLoader(true);
    try {
      if (tempUserId !== "" && tempUserId !== null) {
        await updateUserDetails();
        if (userImage?.uri !== "") {
          await uploadImage();
        } else {
          const profileInfo = {
            aliasName,
            emailAddress,
            phone,
            aboutMe,
            countryCode: "+91",
            profile_id: tempUserId,
            profile_category: fields?.selectedCategory,
            subcategory_fk: fields?.selectedSubcategory,
          };
          navigation.navigate(SCREEN_NAMES.profileExtraDetails, {
            profileInfo: profileInfo,
            from: "create",
            comingFrom: comingFrom,
            dynamicFields: fields?.inputFields,
          });
        }
      }
    } catch (error) {
      isSetButtonLoader(false);
      Toast.show({
        description: "An error occurred while updating your details.",
      });
    } finally {
      isSetButtonLoader(false);
    }
  };

  const handlePhoneChange = (text: string) => {
    setShowOtpInputs(false);
    setIsPhoneAvailable(false);
    setIsEmailIdAvaialable(false);
    phoneError && setPhoneError("");
    setPhoneVerified(false);
    setIsPhoneVerifyDisabled(false);
    const formattedInput = text.replace(/[^0-9]/g, "");
    setPhone(formattedInput);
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

  const callResendActionEmail = () => {
    setotpReset(true);
    setemailOtpText("");
    if (Validations.isValidEmail(emailAddress)) {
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

  const checkEmailVerified = () => {
    if (Validations.isValidEmail(emailAddress) && emailVerified) {
      return true;
    } else {
      return false;
    }
  };

  const checkPhoneVerified = () => {
    if (phone.length > 9 && phoneVerified) {
      return true;
    } else {
      return false;
    }
  };

  const handleEmailVerify = () => {
    setotpReset(true);
    setemailOtpText("");
    setemailOtpError(false);
    if (Validations.isValidEmail(emailAddress) !== false) {
      checkUserDataAvailability("profile_email", emailAddress);
      setIsEmailVerifyDisabled(true); // Disable the email verify button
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
    Keyboard.dismiss();
    if (phone?.length > 9) {
      checkUserDataAvailability("profile_phone", "+91" + phone);
      setIsPhoneVerifyDisabled(true); // Disable the phone verify button
    } else {
      setShowOtpInputs(false);
      setIsPhoneAvailable(false);
      setIsEmailVerifyDisabled(false);
    }
  };

  /**
   * API implementation methods
   */
  const createUserProfile = async (type: string, value: string) => {
    const payload = {
      alias_nn: aliasName,
      name_nn: aliasName,
      category: 1,
      social_site: 1,
      phone_number: !phoneVerified && phone.length > 9 ? "+91" + phone : "",
      email: !emailVerified ? emailAddress : "",
      location: {
        latitude: currentLocation?.latitude,
        longitude: currentLocation?.longitude,
      },
      keywords: ["test"],
    };
    await apiService
      .post({
        endPoint: `${Config.BaseURL}${Config.EndPoints.CreateProfile}`,
        withCredentials: true,
        payload: payload,
      })
      .then((response) => {
        if (response?.status == 200) {
          setTempUserid(response?.data?.data?.data?.profile_id);
        }
      })
      .catch((error) => {
        setemailOtpError(false);
        setShowEmailOtpInputs(false);
        setShowOtpInputs(false);
        setOtpText("");
        setOtpError(false);
        setemailOtpError(false);
        if (type == "email") setIsEmailIdAvaialable(true);
        else if (type == "phone") setIsPhoneAvailable(true);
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
  };

  const checkUserDataAvailability = async (type: string, value: string) => {
    let endpoint =
      Config.EndPoints.DataExistingCheck + "?type=" + type + "&value=" + value;
    if (type == "profile_phone") {
      endpoint =
        Config.EndPoints.DataExistingCheck +
        "?type=" +
        type +
        "&value=" +
        encodeURIComponent(value);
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
              }
              if (tempUserId == "") createUserProfile(type, value);
              else updateProfileData("phone", value, isVerifiedLocal);
            }
            if (type == "profile_email") {
              if (isVerifiedLocal) {
                setShowEmailOtpInputs(false);
                setEmailVerified(true);
              } else {
                setShowEmailOtpInputs(true);
                setIsEmailIdAvaialable(false);
              }

              if (tempUserId == "") {
                createUserProfile(type, value);
              } else updateProfileData("email", value, isVerifiedLocal);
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
          Toast?.show({ description: response?.data?.data?.message });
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

  const updateProfileData = async (
    type?: string,
    value?: string,
    isVerified?: boolean
  ) => {
    let payload: any = null;
    if (type == "email") {
      payload = {
        profile_id: tempUserId,
        email: value,
      };
    } else if (type == "phone") {
      payload = {
        profile_id: tempUserId,
        phone_number: value?.length > 9 ? value : "",
      };
    }

    await apiService
      .patch({
        endPoint: `${Config.BaseURL}${Config.EndPoints.CreateProfile}`,
        withCredentials: true,
        payload: payload,
      })
      .then((response) => {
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
          // Toast.show({
          //   description: JSON.stringify(error?.response?.data?.message),
          // });
        } else {
          Toast.show({
            description: t("Texts.Common.ErrorMessage"),
          });
        }
      });
  };

  const verifyProfileOTP = async (type?: string) => {
    if (type == "email") {
      setEmailLoader(true);
    } else {
      setPhoneLoader(true);
    }
    const payload = {
      id: tempUserId,
      otp: type == "phone" ? Number(otpText) : Number(emailotpText),
      type: type,
    };
    await apiService
      .post({
        endPoint: `${Config.BaseURL}${Config.EndPoints.VerifyProfileOTP}`,
        withCredentials: true,
        payload: payload,
      })

      .then((response) => {
        if (response?.status == 200) {
          if (type == "phone") {
            setPhoneLoader(false);
            setShowPhoneotpModal(true);
            setShowOtpInputs(false);
            setPhoneVerified(true);
            setOtpText("");
            setphoneotpReset(true);

            setTimeout(() => {
              setShowPhoneotpModal(false);
            }, 2000);
          }
          if (type == "email") {
            setEmailLoader(false);
            setShowEmailotpModal(true);
            setEmailVerified(true);
            setemailOtpText("");
            setShowEmailOtpInputs(false);
            setemailOtpError(false);
            setIsEmailIdAvaialable(false);
            setotpReset(true);
            setTimeout(() => {
              setShowEmailotpModal(false);
            }, 2000);
          }
        } else {
          if (type == "phone") {
            setPhoneLoader(false);
            setOtpError(true);
          }
          if (type == "email") {
            setEmailLoader(false);
            setemailOtpError(true);
          }
        }
      })
      .catch((error) => {
        if (type == "email") {
          setEmailLoader(false);
          setShowEmailOtpInputs(true);
          setemailOtpError(true);
          setotpReset(true);
          setemailOtpText("");
        }
        if (type == "phone") {
          setPhoneLoader(false);
          setShowOtpInputs(true);
          setOtpError(true);
          setphoneotpReset(true);
          setOtpText("");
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
  };

  const updateUserDetails = async () => {
    await apiService
      .patch({
        endPoint: `${Config.BaseURL}${Config.EndPoints.CreateProfile}`,
        withCredentials: true,
        payload: {
          profile_id: tempUserId,
        },
      })
      .then((response) => {
        if (response?.status == 200) {
          setShowEmailOtpInputs(false);
          setShowOtpInputs(false);
          setOtpText("");
          setOtpError(false);
          setemailOtpError(false);
          setIsPhoneAvailable(false);
          setIsEmailIdAvaialable(false);
        } else {
          setShowEmailOtpInputs(false);
          setShowOtpInputs(false);
          setOtpText("");
          setOtpError(false);
          setemailOtpError(false);
          setIsPhoneAvailable(false);
          setIsEmailIdAvaialable(false);
        }
      })
      .catch((error) => {
        setShowEmailOtpInputs(false);
        setShowOtpInputs(false);
        setOtpText("");
        setOtpError(false);
        setemailOtpError(false);
        setIsPhoneAvailable(false);
        setIsEmailIdAvaialable(false);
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
  };

  const uploadImage = async () => {
    const formData: FormData = new FormData();
    formData.append("id", tempUserId);
    formData.append("image", {
      uri:
        Platform.OS === "ios"
          ? userImage?.uri.replace("file://", "")
          : userImage?.uri,
      name: userImage?.fileName,
      type: userImage?.type,
    });

    await axios({
      url: Config.BaseURL + Config.EndPoints.AddUserProfilePicture,
      method: "POST",
      data: formData,
      headers: {
        Accept: "application/json",
        "Content-Type": "multipart/form-data",
        "cache-control": "no-cache",
        Authorization: "Bearer " + `${access}`,
      },
      transformRequest: (data, headers) => {
        return formData;
      },
    })
      .then((response: any) => {
        if (response?.status === 200) {
          const profileInfo = {
            aliasName,
            emailAddress,
            phone,
            aboutMe,
            countryCode: "+91",
            profile_id: tempUserId,
            profile_category: fields?.selectedCategory,
            subcategory_fk: fields?.selectedSubcategory,
          };
          navigation.navigate(SCREEN_NAMES.profileExtraDetails, {
            profileInfo: profileInfo,
            from: "create",
            comingFrom: comingFrom,
            dynamicFields: fields?.inputFields,
          });
        } else {
          setShowImageError(true);
        }
      })
      .catch((error) => {
        setShowImageError(true);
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
  };
  const fetchCategories = async () => {
    if (fields?.categories?.length > 0) return;
    setFields((prev) => ({
      ...prev,
    }));
    try {
      const response = await apiService.get({
        endPoint: `${Config.BaseURL}${Config.EndPoints.ProfileCategory}`,
        withCredentials: true,
      });
      if (response?.status == 200) {
        setFields((prev) => ({
          ...prev,
          categories: response?.data?.data?.map((item: any) => ({
            label: item?.name_nn,
            value: item?.profile_category_id,
          })),
        }));
      }
    } catch (error: any) {
      setFields((prev) => ({
        ...prev,
      }));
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
    }
  };

  const fetchSubcategories = async (categoryId: any) => {
    setFields((prev) => ({
      ...prev,
    }));
    try {
      const response = await apiService.get({
        endPoint: `${Config.BaseURL}${Config.EndPoints.ProfileSubCategory}${categoryId}/`,
      });
      if (response?.status == 200) {
        setFields((prev) => ({
          ...prev,
          subcategories: response?.data?.data?.subcategories?.map(
            (item: any) => ({
              label: item?.name,
              value: item?.subcategory_id,
              inputFields: JSON.stringify(item?.input_fields) || [],
            })
          ),
          inputFields: [],
        }));
      }
    } catch (error: any) {
      setFields((prev) => ({
        ...prev,
      }));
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
    }
  };
  /**
   * UI method Implementations
   */
  const renderHeaderSection = () => {
    return (
      <View style={styles.headerContainer}>
        <Text mt={18} fontWeight={"bold"} lineHeight={32} fontSize={"26"}>
          {t("Texts.CreateProfile.ProfileInfo")}
        </Text>
        <Text fontSize={14} color={"#71727A"}>
          {t("Texts.CreateProfile.ChooseInterest")}
        </Text>
      </View>
    );
  };

  const handleBackButton = () => {
    navigation.goBack();
  };

  const renderImageUploadFail = () => {
    return (
      <Modal
        isModalVisible={showImageError}
        child={
          <View style={styles.modalChild}>
            <View style={styles.modalSubview}>
              <Text style={styles.modalTitle}>
                {t("Texts.CreateProfile.ImageUploadError")}
              </Text>
              <TouchableOpacity
                onPress={() => {
                  setShowImageError(false);
                  setShowImageOptions(true);
                }}
              >
                <Close_New />
              </TouchableOpacity>
            </View>

            <ErrorIcon style={styles.errorIcon} />

            <View style={styles.errorList}>
              <Text style={styles.modalItems}>
                {t("Texts.CreateProfile.imageErrors")}
              </Text>
            </View>
          </View>
        }
      />
    );
  };

  const renderImageSection = () => {
    if (userImage?.uri !== "") {
      return (
        <TouchableOpacity onPress={invokeLaunchCamera} style={styles.imageView}>
          <FastImage
            source={{
              uri: userImage?.uri,
            }}
            style={styles.profileImage}
            resizeMode={FastImage.resizeMode.cover}
          />
          <CameraIcon style={styles.camIcon} />
        </TouchableOpacity>
      );
    } else {
      return (
        <TouchableOpacity style={styles.imageView} onPress={invokeLaunchCamera}>
          <FastImage
            source={{
              uri: user_data?.image,
            }}
            style={styles.profileImage}
            resizeMode={FastImage.resizeMode.cover}
          />
          <CameraIcon style={styles.camIcon} />
        </TouchableOpacity>
      );
    }
  };

  const renderEmailSuccess = () => (
    <>
      <Modal
        isModalVisible={showEmailotpModal}
        child={
          <>
            <View style={styles.modalView}>
              <Success style={styles.successIcon} />
              <Text style={styles.successMsg}>
                {t("Texts.AdditionalDetails.Verified_EMAIL_MSG")}
              </Text>
            </View>
          </>
        }
      />
    </>
  );

  const renderPhoneSuccess = () => (
    <>
      <Modal
        isModalVisible={showPhoneotpModal}
        child={
          <>
            <View style={styles.modalView}>
              <Success style={styles.successIcon} />
              <Text style={styles.successMsg}>
                {t("Texts.AdditionalDetails.Verified_PHONE_MSG")}
              </Text>
            </View>
          </>
        }
      />
    </>
  );

  const renderImageOptions = () => (
    <ActionSheet
      isOpen={showImageOptions}
      onClose={() => setShowImageOptions(false)}
    >
      <View style={styles.bottomSheetMainView}>
        <View style={[styles.bottomSheetRow, { justifyContent: "flex-end" }]}>
          <TouchableOpacity onPress={() => setShowImageOptions(false)}>
            <Close_New />
          </TouchableOpacity>
        </View>
        <Text style={styles.bottomText}>
          {t("Texts.CreateProfile.ImageOptions.SelectOption")}
        </Text>
        <TouchableOpacity
          style={styles.bottomSheetRow}
          onPress={() => {
            setShowImageOptions(false);
            showCamera();
          }}
        >
          <Text style={styles.bottomSheetText}>
            {t("Texts.CreateProfile.ImageOptions.Camera")}
          </Text>
        </TouchableOpacity>
        <Divider
          bg={appColor.primary_light}
          width={"90%"}
          style={styles.center}
        />
        <TouchableOpacity
          style={styles.bottomSheetRow}
          onPress={() => {
            setShowImageOptions(false);

            uploadFromGallery();
          }}
        >
          <Text style={styles.bottomSheetText}>
            {t("Texts.CreateProfile.ImageOptions.Gallery")}
          </Text>
        </TouchableOpacity>
        {userImage.uri !== "" && (
          <Divider
            bg={appColor.primary_light}
            width={"90%"}
            style={styles.center}
          />
        )}
        {userImage.uri !== "" && (
          <TouchableOpacity
            style={styles.bottomSheetRow}
            onPress={() => removeImage()}
          >
            <Text style={[styles.bottomSheetText, styles.red]}>
              {t("Texts.CreateProfile.ImageOptions.Remove")}
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </ActionSheet>
  );

  return (
    <SafeAreaView style={styles.safeAreaMain}>
      <BaseView
        loader={false}
        title={t("Texts.CreateProfile.CreateProfile")}
        onBackButtonPress={handleBackButton}
      >
        <KeyboardAvoidingView behavior="padding" style={styles.container}>
          <ScrollView
            nestedScrollEnabled
            showsVerticalScrollIndicator={false}
            style={styles.scrollView}
            keyboardShouldPersistTaps="handled"
          >
            {renderHeaderSection()}

            {renderImageSection()}

            {profilePictureError && (
              <Text style={styles.profileErrorLabel}>
                {t("Texts.CreateProfile.Validations.ProfilePic")}
              </Text>
            )}

            <TextInput
              ref={aliasInputRef}
              mode="outlined"
              placeholder={t("Texts.CreateProfile.AliasName")}
              value={aliasName}
              onChangeText={aliasCardChangeHandler}
              maxLength={30}
              placeholderTextColor={appColor.placeHolder}
              outlineColor={appColor.placeHolder}
              onFocus={() => setFocusedField("alias")}
              onBlur={() => setFocusedField(null)}
              activeOutlineColor={
                focusedField === "alias"
                  ? appColor.primary_new
                  : appColor.placeHolder
              }
              outlineStyle={styles.outlineStyle}
              style={styles.aliasInput}
            />
            <View style={styles.subContainer} />

            {aliasName?.length > 2 && (
              <EmailInput
                ref={emailInputRef}
                placeholder={t("Texts.CreateProfile.EmailAddress")}
                inputLabel=""
                containerStyle={styles.emailContainerStyle}
                style={styles.phoneInput}
                emailAddress={emailAddress}
                onChange={handleEmailChange}
                errorMessage={emailError && emailError}
                onVerifyPress={handleEmailVerify}
                isVerified={checkEmailVerified()}
                isVerifyDisabled={isEmailVerifyDisabled}
                isReadOnly={aliasName?.length > 2 ? false : true}
                keyboardType={"email-address"}
                maxLength={50}
                onFocus={() => setFocusedField("email")}
                onBlur={() => setFocusedField(null)}
                isFocused={focusedField == "email"}
              />
            )}
            {isEmailAvaialable && (
              <Text style={styles.label}>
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
                    handleTextChange={(otp) => {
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
                    loader={emailLoader}
                    onPress={() => {
                      verifyProfileOTP("email");
                    }}
                  />
                </View>
              </View>
            )}

            {aliasName?.length > 2 && (
              <PhoneInputNomal
                ref={phoneInputRef}
                placeholder={t("Texts.CreateProfile.PhoneNumber")}
                inputLabel=""
                containerStyle={styles.phoneContainerStyle}
                style={styles.phoneInput}
                phoneNumber={phone}
                onChange={handlePhoneChange}
                errorMessage={phoneError && phoneError}
                onVerifyPress={handlePhoneVerify}
                isVerified={checkPhoneVerified()}
                isReadOnly={aliasName?.length > 2 ? false : true}
                keyboardType={"number-pad"}
                maxLength={10}
                isVerifyDisabled={isPhoneVerifyDisabled} // Pass the disabled state to the component
                onFocus={() => setFocusedField("phone")}
                onBlur={() => setFocusedField(null)}
                isFocused={focusedField == "phone"}
              />
            )}
            {isPhoneAvailable && (
              <Text style={styles.label}>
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
                    handleTextChange={(otp) => {
                      setOtpText(otp);
                      setOtpError(false);
                      setIsPhoneAvailable(false);
                    }}
                    reset={phoneotpReset}
                    setReset={setphoneotpReset}
                    otpValue={otpText}
                  />
                  {OtpError && (
                    <Text style={styles.errorText}>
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
                    loader={phoneLoader}
                    onPress={() => {
                      verifyProfileOTP("phone");
                    }}
                  />
                </View>
              </View>
            )}
            {aliasName?.length > 2 && (
              <Dropdown
                style={styles.dropdown}
                data={fields.categories}
                labelField="label"
                valueField="value"
                value={fields.selectedCategory}
                placeholder={t("Texts.CreateProfile.SelectCategory")}
                onChange={(item: any) => {
                  setFields((prev) => ({
                    ...prev,
                    selectedCategory: item?.value,
                  }));
                  fetchSubcategories(item?.value);
                }}
                searchPlaceholder={t("Texts.Home.Search")}
                search
                onFocus={() => {
                  blurAllInputs();
                  setFocusedField(null);
                }}
                containerStyle={styles.dropdownContainer}
                selectedTextStyle={[
                  I18nManager.isRTL && styles.leftAlignText,
                  styles.selectedTextStyle,
                ]}
                itemTextStyle={[
                  I18nManager.isRTL && styles.leftAlignText,
                  styles.itemTextStyle,
                ]}
                placeholderStyle={[
                  I18nManager.isRTL && styles.leftAlignText,
                  styles.selectedTextStyle,
                ]}
                iconStyle={I18nManager.isRTL && styles.dropDownIcon}
                inputSearchStyle={styles.inputSearchStyle}
              />
            )}
            {fields?.subcategories?.length > 0 && aliasName?.length > 2 && (
              <Dropdown
                style={styles.dropdown}
                data={fields?.subcategories}
                labelField="label"
                valueField="value"
                placeholder={t("Texts.CreateProfile.SelectSubCategory")}
                value={fields?.selectedSubcategory}
                onChange={(item: any) => {
                  setFields((prev) => ({
                    ...prev,
                    selectedSubcategory: item?.value,
                    inputFields: item?.inputFields,
                  }));
                }}
                containerStyle={styles.dropdownContainer}
                search
                onFocus={() => {
                  blurAllInputs();
                  setFocusedField(null);
                }}
                selectedTextStyle={[
                  I18nManager.isRTL && styles.leftAlignText,
                  styles.selectedTextStyle,
                ]}
                itemTextStyle={[
                  I18nManager.isRTL && styles.leftAlignText,
                  styles.itemTextStyle,
                ]}
                placeholderStyle={[
                  I18nManager.isRTL && styles.leftAlignText,
                  styles.selectedTextStyle,
                ]}
                iconStyle={I18nManager.isRTL && styles.dropDownIcon}
                inputSearchStyle={styles.inputSearchStyle}
                searchPlaceholder={t("Texts.Home.Search")}
              />
            )}
            <TextInput
              ref={aboutInputRef}
              mode="outlined"
              multiline={true}
              placeholder={t("Texts.CreateProfile.AboutMe")}
              value={aboutMe}
              onChangeText={aboutChangeHandler}
              maxLength={100}
              placeholderTextColor={appColor.placeHolder}
              outlineColor={appColor.placeHolder}
              outlineStyle={styles.aboutOutlineStyle}
              style={[
                styles.aboutInput,
                aliasName?.length > 2 && styles.aboutMargin,
              ]}
              contentStyle={styles.contentStyle}
              onFocus={() => setFocusedField("about")}
              onBlur={() => setFocusedField(null)}
              activeOutlineColor={
                focusedField === "about"
                  ? appColor.primary_new
                  : appColor.placeHolder
              }
            />
            <Button
              text={t("Texts.CreateProfile.Next")}
              disabled={btnDisabled}
              onPress={btnContinueHandler}
              loader={isButtonLoader}
            />
            <View style={{ height: normalize(30) }} />
          </ScrollView>

          {renderEmailSuccess()}

          {renderPhoneSuccess()}

          {renderImageUploadFail()}

          {renderImageOptions()}
        </KeyboardAvoidingView>
      </BaseView>
    </SafeAreaView>
  );
};

export default CreateProfile;
