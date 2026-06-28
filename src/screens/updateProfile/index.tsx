import React, { useEffect, useRef, useState } from "react";
import {
  CameraOptions,
  launchCamera,
  launchImageLibrary,
} from "react-native-image-picker";
import { Divider, Pressable, ScrollView, Toast } from "native-base";
import { RESULTS } from "react-native-permissions";
import {
  BackHandler,
  I18nManager,
  Keyboard,
  KeyboardAvoidingView,
  PermissionsAndroid,
  Platform,
  SafeAreaView,
  TouchableOpacity,
  View,
} from "react-native";
import axios from "axios";
import { TextInput } from "react-native-paper";
import { Camera } from "expo-camera";
import RNOtpVerify from "react-native-otp-verify";
import ImagePicker from "react-native-image-crop-picker";
import FastImage from "react-native-fast-image";
import Geolocation from "@react-native-community/geolocation";
import { useTranslation } from "react-i18next";
import { Image } from "react-native-compressor";
import { Dropdown } from "react-native-element-dropdown";

//local imports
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
import { normalize } from "../../utils/normalize";
import {
  CameraIcon,
  Close_New,
  ErrorIcon,
  ImgPlaceholder,
  Success,
} from "../../assets/svg";
import { Config } from "../../api/config";
import EmailInput from "../../components/EmailInput";
import Modal from "../../components/modal";
import PhoneInputNomal from "../../components/PhoneInputNomal";
import { apiService } from "../../api/apiservice";
import { showSettingsAlert } from "../../utils/permissions";
import { useSelector } from "react-redux";
import { useFocusEffect } from "@react-navigation/native";
import { handleTokenExpiry } from "../../utils/functions";
import CreateProfileSkeleton from "../../components/skeleton/profileSkeleton";

const UpdateProfile = ({ navigation, route }: any) => {
  const { t } = useTranslation();
  const { user_data, access } = useSelector((state: any) => state.login);
  const isOrganisationEmpty =
    !user_data?.organisation ||
    Object.keys(user_data?.organisation)?.length === 0;

  const [loader, setLoader] = useState(false);
  const [phoneLoader, setPhoneLoader] = useState(false);
  const [emailLoader, setEmailLoader] = useState(false);
  const [isButtonLoader, isSetButtonLoader] = useState<boolean>(false);
  const [btnDisabled, setBtnDisabled] = useState(false);
  const [intialLoader, setIntialLoader] = useState(false);
  const [userImage, setUserImage] = useState({
    uri: "",
    fileName: "",
    type: "",
  });
  const [tempUserId, setTempUserid] = useState(
    route?.params?.id ? route?.params?.id : null
  );
  const [profilePictureError, setProfilePictureError] = useState(false);
  const [nameError, setNameError] = useState(false);
  const [aliasName, setAliasName] = useState("");
  const [emailAddress, setEmailAddress] = useState("");
  const [emailError, setEmailError] = useState("");
  const [aboutMe, setAboutMe] = useState("");
  const [aboutError, setAboutError] = useState(false);
  const [locationCord, setLocationCord] = useState<any>("");
  const [profileDetails, setProfileDetails] = useState<any>(null);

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
  const [showImageError, setShowImageError] = useState(false);
  const [cameraResult, setCameraResult] = useState<string>("");
  const [otpReset, setotpReset] = useState(false);
  const [phoneotpReset, setphoneotpReset] = useState(false);
  const [showImageOptions, setShowImageOptions] = useState(false);
  const [cameraPermission, setCameraPermission] = useState(false);
  const [isEmailVerifyDisabled, setIsEmailVerifyDisabled] = useState(false);
  const [isPhoneVerifyDisabled, setIsPhoneVerifyDisabled] = useState(false);
  const [currentLocation, setCurrentLocation] = useState({
    latitude: "",
    longitude: "",
  });
  const [fields, setFields] = useState<any>({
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
    if (route?.params?.id !== null) {
      checkExistingUserData();
    }
  }, []);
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

  useFocusEffect(
    React.useCallback(() => {
      const isAliasValid = aliasName?.trim() !== "";
      const isEmailChanged = emailAddress !== profileDetails?.email;
      const isPhoneChanged =
        phone !== (profileDetails?.phone_number?.replace(/^(\+91)/, "") ?? "");

      const isEmailEmpty = emailAddress?.trim() === "";
      const isPhoneEmpty = phone?.trim() === "" || phone === null;
      const isEmailVerified = !isEmailChanged || emailVerified;
      const isPhoneVerified = !isPhoneChanged || phoneVerified;

      const areCategoryAndSubcategorySelected =
        Boolean(fields?.selectedCategory) &&
        Boolean(fields?.selectedSubcategory);
      const shouldDisableButton =
        !isAliasValid ||
        (isEmailChanged && !isEmailVerified) ||
        (isPhoneChanged && !isPhoneVerified) ||
        (isEmailEmpty && profileDetails?.email) ||
        !areCategoryAndSubcategorySelected ||
        (!isPhoneEmpty &&
          profileDetails?.phone_number &&
          profileDetails?.phone_number?.trim() === "");

      if (shouldDisableButton === "") {
        setBtnDisabled(false);
      } else {
        setBtnDisabled(shouldDisableButton);
      }
    }, [
      aliasName,
      emailAddress,
      phone,
      profileDetails,
      emailVerified,
      phoneVerified,
      fields?.selectedCategory,
      fields?.selectedSubcategory,
    ])
  );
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
  useEffect(() => {
    if (fields?.selectedCategory) {
      fetchSubcategories(fields?.selectedCategory);
    }
  }, [fields?.selectedCategory]);
  const startOtpListening = () => {
    RNOtpVerify.getOtp()
      .then(() => {
        RNOtpVerify.addListener(otpHandler);
      })
      .catch((err) => console.log(err));
  };
  const blurAllInputs = () => {
    aliasInputRef.current?.blur();
    emailInputRef.current?.blur();
    phoneInputRef.current?.blur();
    aboutInputRef.current?.blur();
    Keyboard.dismiss();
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
      if (Platform.OS === "android" || Platform.OS === "ios") {
        if (status === PermissionsAndroid.RESULTS.GRANTED) {
          setCameraResult(status);
          setShowImageOptions(true);
        } else if (status === PermissionsAndroid.RESULTS.DENIED) {
          setCameraPermission(false);
        } else if (status === PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN) {
          setCameraPermission(false);
          showSettingsAlert("Camera");
        }
      }
    } catch (error) {
      Toast.show({
        description: "An error occurred while checking permissions.",
      });
    }
  };

  const invokeLaunchCamera = () => {
    setProfilePictureError(false);
    if (cameraResult != RESULTS.GRANTED) {
      checkPermissions();
    } else {
      setShowImageOptions(true);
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
      .then(async (response: any) => {
        const details = response.assets[0];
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
          setUserImage({
            uri: compressedImage,
            fileName: details?.fileName,
            type: details?.type,
          });
          // });
        } else {
          // await ImagePicker.openCropper({
          //   path: details?.uri,
          //   width: 300,
          //   height: 300,
          //   cropping: true,
          //   hideBottomControls: true,
          //   freeStyleCropEnabled: true,
          //   cropperCircleOverlay: true,
          //   mediaType: "photo",
          // }).then((croppedImage: any) => {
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
        if (response.didCancel) {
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
            setUserImage({
              uri: compressedImage,
              fileName: details.fileName,
              type: details.type,
            });
            // });
          } else {
            // await ImagePicker.openCropper({
            //   path: details?.uri,
            //   width: 300,
            //   height: 300,
            //   cropping: true,
            //   hideBottomControls: true,
            //   freeStyleCropEnabled: true,
            //   cropperCircleOverlay: true,
            //   mediaType: "photo",
            // }).then((croppedImage: any) => {
            setUserImage({
              uri: details?.uri,
              fileName: details?.fileName,
              type: details?.type,
            });
            // });
          }
        }
      })
      .catch((error: any) => {
        setLoader(false);
      });
  };
  const removeImage = () => {
    setUserImage({ uri: "", fileName: "", type: "" });
    setShowImageOptions(false);
  };

  const aliasCardChangeHandler = (text: string) => {
    const formattetAliasName = text
      .replace(/[^a-zA-Z\s]/g, "")
      ?.replace(/^\s+/, "");
    setAliasName(formattetAliasName);
  };

  const aboutChangeHandler = (text: string) => {
    const formattedText = text.replace(/[^a-zA-Z0-9@:,.&-_()\n ]/g, "");
    setAboutMe(formattedText);
    setAboutError(false);
  };

  const btnContinueHandler = async () => {
    isSetButtonLoader(true);
    try {
      await updateUserDetails();
    } catch (error) {
      isSetButtonLoader(false);
      Toast.show({
        description: "An error occurred while updating your details.",
      });
    } finally {
      isSetButtonLoader(false);
    }
  };

  const handlePhoneChange = (text: any) => {
    setPhoneVerified(false);
    setShowOtpInputs(false);
    setIsPhoneAvailable(false);
    setIsEmailIdAvaialable(false);
    phoneError && setPhoneError("");
    setIsPhoneVerifyDisabled(false);
    const formattedInput = text.replace(/[^a-zA-Z0-9 ]/g, "");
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

  const handleBackButton = () => {
    navigation.goBack();
  };

  const checkName = () => {
    if (aliasName?.length > 2) {
      invokeLaunchCamera();
    } else {
      setNameError(true);
    }
  };

  const checkEmailVerified = () => {
    if (
      (emailAddress == profileDetails?.email &&
        Validations.isValidEmail(emailAddress)) ||
      emailVerified
    ) {
      return true;
    } else {
      return false;
    }
  };

  const checkPhoneVerified = () => {
    if (
      (phone == profileDetails?.phone_number?.replace(/^(\+91)/, "") &&
        phone != "") ||
      phoneVerified
    ) {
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
      setIsPhoneVerifyDisabled(true);
    } else {
      setShowOtpInputs(false);
      setIsPhoneAvailable(false);
      setIsEmailVerifyDisabled(false);
    }
  };

  /**
   * API implementation methods
   */
  const checkExistingUserData = async () => {
    setIntialLoader(true);
    await apiService
      .get({
        endPoint: `${Config.BaseURL}${Config.EndPoints.GetProfileByID}${route?.params?.id}/`,
        withCredentials: true,
      })
      .then(async (response) => {
        if (response?.status == 200) {
          setIntialLoader(false);
          setProfileDetails(response?.data?.data);
          setAliasName(response?.data?.data.alias_nn);
          setEmailAddress(response?.data?.data?.email);
          setTempUserid(response?.data?.data?.profile_id);
          setPhoneVerified(response?.data?.data?.phone_verified);
          setEmailVerified(response?.data?.data?.email_verified);
          const selectedCategory = response?.data?.data?.profile_category
            ? response?.data?.data?.profile_category?.id
            : null;
          const selectedSubcategory = response?.data?.data?.subcategory_fk
            ? response?.data?.data?.subcategory_fk?.profile_subcategory_id
            : null;
          const inputFields = JSON.stringify(
            response?.data?.data?.profile_data
          );
          setFields((prev: any) => ({
            ...prev,
            selectedCategory,
            selectedSubcategory,
            inputFields: inputFields,
          }));

          // setLocationCord(extractLatLongString(response?.data?.location));
          if (response?.data?.data?.phone_number) {
            const phone = response?.data?.data?.phone_number?.replace(
              /^(\+91)/,
              ""
            );
            setPhone(phone);
          }
          setAboutMe(
            response?.data?.data?.about ? response?.data?.data?.about : ""
          );
          await fetchCategories();
          await fetchSubcategories(response?.data?.data?.profile_category?.id);
        }
      })
      .catch((error) => {
        setIntialLoader(false);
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
              if (response?.data?.data?.data_available) {
                if (isVerifiedLocal) {
                  setShowOtpInputs(false);
                  setPhoneVerified(true);
                }
              } else {
                setShowOtpInputs(true);
                setIsPhoneAvailable(false);
              }
              updateProfileData("phone", value, isVerifiedLocal);
            }
            if (type == "profile_email") {
              if (response?.data?.data?.is_verified) {
                if (isVerifiedLocal) {
                  setShowEmailOtpInputs(false);
                  setEmailVerified(true);
                }
              } else {
                setShowEmailOtpInputs(true);
                setIsEmailIdAvaialable(false);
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
            description: JSON.stringify(error?.response?.data?.errors),
          });
        } else {
          Toast.show({
            description: t("Texts.Common.ErrorMessage"),
          });
        }
      });
  };

  const updateProfileData = async (
    type?: any,
    value?: any,
    isVerified?: boolean
  ) => {
    let payload: any = null;
    if (type == "email") {
      payload = {
        profile_id: tempUserId,
        email: !emailVerified ? emailAddress : "",
      };
    } else if (type == "phone") {
      payload = {
        profile_id: tempUserId,
        phone_number: !phoneVerified && phone.length > 9 ? value : "",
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
          Toast?.show({ description: response?.data?.data?.message });
          setShowOtpInputs(false);
          setOtpText("");
          setOtpError(false);
          setIsPhoneAvailable(false);
        }
      })
      .catch((error) => {
        if (type == "phone") {
          setIsPhoneAvailable(true);
          setShowOtpInputs(false);
        }
        if (type == "email") {
          setIsEmailIdAvaialable(true);
          setShowEmailOtpInputs(false);
        }
        setShowOtpInputs(false);
        setOtpText("");
        setOtpError(false);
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

  const verifyProfileOTP = async (type?: any) => {
    if (type == "email") {
      setEmailLoader(true);
    } else {
      setPhoneLoader(true);
    }
    await apiService
      .post({
        endPoint: `${Config.BaseURL}${Config.EndPoints.VerifyProfileOTP}`,
        withCredentials: true,
        payload: {
          id: tempUserId,
          otp: type == "phone" ? Number(otpText) : Number(emailotpText),
          type: type,
        },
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
            setotpReset(true);
            setIsEmailIdAvaialable(false);
            setTimeout(() => {
              setShowEmailotpModal(false);
            }, 2000);
          }
        } else {
          Toast?.show({ description: response?.data?.message });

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
          //   description: JSON.stringify(error?.response?.data?.errors),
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
          location: {
            latitude: currentLocation?.latitude,
            longitude: currentLocation?.longitude,
          },
        },
      })
      .then(async (response) => {
        if (response?.status == 200) {
          setOtpError(false);
          setIsPhoneAvailable(false);
          setShowEmailOtpInputs(false);
          setOtpText("");
          setOtpError(false);
          setemailOtpError(false);
          setIsEmailIdAvaialable(false);
          if (userImage?.uri !== "") {
            await uploadProfileImage();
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
              from: "Update",
              dynamicFields: fields?.inputFields,
            });
          }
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
        setShowOtpInputs(false);
        setOtpText("");
        setOtpError(false);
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

  const uploadProfileImage = async () => {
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
        if (response.status === 200) {
          setBtnDisabled(false);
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
            from: "Update",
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
          //   description: JSON.stringify(error?.response?.data?.errors),
          // });
        } else {
          Toast.show({
            description: t("Texts.Common.ErrorMessage"),
          });
        }
      });
  };
  const fetchCategories = async () => {
    try {
      const response = await apiService.get({
        endPoint: `${Config.BaseURL}${Config.EndPoints.ProfileCategory}`,
        withCredentials: true,
      });
      if (response?.status == 200) {
        setFields((prev: any) => ({
          ...prev,
          categories: response?.data?.data?.map((item: any) => ({
            label: item?.name_nn,
            value: item?.profile_category_id,
          })),
        }));
      }
    } catch (error: any) {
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
    try {
      const response = await apiService.get({
        endPoint: `${Config.BaseURL}${Config.EndPoints.ProfileSubCategory}${categoryId}/`,
      });
      if (response?.status == 200) {
        setFields((prev: any) => ({
          ...prev,
          subcategories: response?.data?.data?.subcategories?.map(
            (item: any) => ({
              label: item?.name,
              value: item?.subcategory_id,
              inputFields: JSON.stringify(item?.input_fields) || [],
            })
          ),
        }));
      }
    } catch (error: any) {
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
   * UI methods implementations
   */
  const renderHeaderSection = () => (
    <View style={styles.headerSection}>
      <Text mt={18} fontWeight="bold" lineHeight={32} fontSize="26">
        {t("Texts.CreateProfile.ProfileInfo")}
      </Text>
      <Text fontSize={14} color="#71727A" textAlign={"center"}>
        {t("Texts.CreateProfile.ChooseInterest")}
      </Text>
    </View>
  );

  const renderImageUploadFail = () => (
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
          <View style={styles.labelsView}>
            <ErrorIcon style={styles.errorIcon} />

            <Text style={styles.modalItems}>
              {t("Texts.CreateProfile.imageErrors")}
            </Text>
          </View>
        </View>
      }
    />
  );

  const renderImageSection = () => (
    <View style={styles.marginTop}>
      <Pressable onPress={checkName}>
        <FastImage
          source={{
            uri: userImage?.uri || profileDetails?.image || "",
          }}
          style={styles.profileImage}
          resizeMode={FastImage.resizeMode.cover}
        />
        <CameraIcon style={styles.camIcon} />
      </Pressable>
      {!profileDetails && (
        <Pressable mt="3" p="4" alignSelf="center">
          <ImgPlaceholder />
        </Pressable>
      )}
    </View>
  );

  const renderEmailSuccess = () => (
    <Modal
      isModalVisible={showEmailotpModal}
      child={
        <View style={styles.modalView}>
          <Success style={styles.successIcon} />
          <Text style={styles.successMsg}>
            {t("Texts.AdditionalDetails.Verified_EMAIL_MSG")}
          </Text>
        </View>
      }
    />
  );

  const renderPhoneSuccess = () => (
    <Modal
      isModalVisible={showPhoneotpModal}
      child={
        <View style={styles.modalView}>
          <Success style={styles.successIcon} />
          <Text style={styles.successMsg}>
            {t("Texts.AdditionalDetails.Verified_PHONE_MSG")}
          </Text>
        </View>
      }
    />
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
          width="90%"
          style={styles.headerSection}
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
        {userImage?.uri && (
          <>
            <Divider
              bg={appColor.primary_light}
              width="90%"
              style={styles.headerSection}
            />
            <TouchableOpacity
              style={styles.bottomSheetRow}
              onPress={removeImage}
            >
              <Text style={[styles.bottomSheetText, styles.red]}>
                {t("Texts.CreateProfile.ImageOptions.Remove")}
              </Text>
            </TouchableOpacity>
          </>
        )}
      </View>
    </ActionSheet>
  );

  const renderOtpSection = (type: "email" | "phone") => {
    const otpTextLabel: string = type === "email" ? emailotpText : otpText;
    console.log(otpTextLabel?.length, "length");
    const otpError = type === "email" ? emailOtpError : OtpError;
    const callResendAction =
      type === "email" ? callResendActionEmail : callResendActionPhone;
    const verifyOTP =
      type === "email"
        ? () => verifyProfileOTP("email")
        : () => verifyProfileOTP("phone");
    const otpLoader = type === "email" ? emailLoader : phoneLoader;

    return (
      <View style={styles.phoneVerifyContainer}>
        <View style={styles.phoneVerifyTextContainer}>
          <Text style={styles.otpVerifyText}>
            {t("Texts.AdditionalDetails.OTPMobile")}
          </Text>
          <OTPTextInput
            textInputStyle={styles.otpInput}
            inputCount={4}
            handleTextChange={(otp) => {
              if (type === "email") {
                setemailOtpText(otp);
                setemailOtpError(false);
                setIsEmailIdAvaialable(false);
              } else {
                setOtpText(otp);
                setOtpError(false);
                setIsPhoneAvailable(false);
              }
            }}
            reset={type === "email" ? otpReset : phoneotpReset}
            setReset={type === "email" ? setotpReset : setphoneotpReset}
            otpValue={type == "email" ? emailotpText : otpText}
          />
          {otpError && (
            <Text style={styles.errorText}>
              {t("Texts.AdditionalDetails.InvalidOTP")}
            </Text>
          )}
          <View style={styles.resend}>
            <Text style={styles.receiveStyle}>
              {t("Texts.AdditionalDetails.ReceivedCode")}
            </Text>
            <TouchableOpacity onPress={callResendAction}>
              <Text style={styles.resendLink}>
                {t("Texts.AdditionalDetails.Resend")}
              </Text>
            </TouchableOpacity>
          </View>
          <Button
            text={t("Texts.AdditionalDetails.Continue")}
            style={styles.continueButton}
            disabled={otpTextLabel?.length !== 4}
            loader={otpLoader}
            onPress={verifyOTP}
          />
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeAreaMain}>
      <BaseView
        loader={false}
        title={
          route?.params?.id
            ? t("Texts.CreateProfile.EditProfile")
            : t("Texts.CreateProfile.CreateProfile")
        }
        onBackButtonPress={handleBackButton}
      >
        <KeyboardAvoidingView behavior="padding" style={styles.container}>
          {intialLoader ? (
            <CreateProfileSkeleton fieldCount={5} showImage={true} />
          ) : (
            <>
              <ScrollView
                mb="18"
                nestedScrollEnabled
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
              >
                <>
                  {renderHeaderSection()}
                  {renderImageSection()}

                  {profilePictureError && (
                    <Text style={styles.profileErrorLabel}>
                      {t("Texts.CreateProfile.Validations.ProfilePic")}
                    </Text>
                  )}

                  <View style={styles.spacer} />

                  {/* Alias Name Input */}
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

                  <View style={styles.spacer} />

                  {/* Email Input */}
                  <EmailInput
                    ref={emailInputRef}
                    placeholder={t("Texts.CreateProfile.EmailAddress")}
                    inputLabel=""
                    containerStyle={styles.emailContainerStyle}
                    style={styles.phoneInput}
                    emailAddress={emailAddress}
                    onChange={handleEmailChange}
                    errorMessage={emailError}
                    onVerifyPress={handleEmailVerify}
                    isVerified={checkEmailVerified()}
                    isVerifyDisabled={isEmailVerifyDisabled}
                    onFocus={() => setFocusedField("email")}
                    onBlur={() => setFocusedField(null)}
                    isFocused={focusedField == "email"}
                  />

                  {isEmailAvaialable && (
                    <Text
                      style={[
                        styles.emailAvailableText,
                        { paddingLeft: normalize(8) },
                      ]}
                    >
                      {t("Texts.CreateProfile.EmailAvailable")}
                    </Text>
                  )}

                  {showEmailOtpInputs &&
                    !checkEmailVerified() &&
                    renderOtpSection("email")}
                  <View style={styles.spacer1} />

                  {/* Phone Input */}
                  <PhoneInputNomal
                    ref={phoneInputRef}
                    placeholder={t("Texts.CreateProfile.PhoneNumber")}
                    inputLabel=""
                    containerStyle={styles.containerStyle}
                    style={styles.phoneInput}
                    phoneNumber={phone}
                    onChange={handlePhoneChange}
                    errorMessage={phoneError}
                    onVerifyPress={handlePhoneVerify}
                    isVerified={checkPhoneVerified()}
                    keyboardType="number-pad"
                    maxLength={10}
                    isVerifyDisabled={isPhoneVerifyDisabled}
                    onFocus={() => setFocusedField("phone")}
                    onBlur={() => setFocusedField(null)}
                    isFocused={focusedField == "phone"}
                  />

                  {isPhoneAvailable && (
                    <Text
                      style={[
                        styles.emailAvailableText,
                        { paddingLeft: normalize(8) },
                      ]}
                    >
                      {t("Texts.CreateProfile.PhoneAvailable")}
                    </Text>
                  )}

                  {showOtpInputs &&
                    !checkPhoneVerified() &&
                    renderOtpSection("phone")}

                  <Dropdown
                    style={styles.dropdown}
                    data={fields.categories}
                    labelField="label"
                    valueField="value"
                    placeholder={t("Texts.CreateProfile.SelectCategory")}
                    value={fields.selectedCategory}
                    onChange={(item) => {
                      setFields((prev: any) => ({
                        ...prev,
                        selectedCategory: item?.value,
                        selectedSubcategory: "",
                      }));
                      Keyboard.dismiss();
                    }}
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
                    searchPlaceholder={t("Texts.Home.Search")}
                  />
                  <Dropdown
                    style={styles.dropdown2}
                    data={fields.subcategories}
                    labelField="label"
                    valueField="value"
                    placeholder={t("Texts.CreateProfile.SelectSubCategory")}
                    value={fields.selectedSubcategory}
                    onChange={(item) => {
                      setFields((prev: any) => ({
                        ...prev,
                        selectedSubcategory: item?.value,
                        inputFields: item?.inputFields,
                      }));
                    }}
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
                    searchPlaceholder={t("Texts.Home.Search")}
                  />

                  {/* About Me Input */}
                  <TextInput
                    ref={aboutInputRef}
                    mode="outlined"
                    multiline
                    placeholder={t("Texts.CreateProfile.AboutMe")}
                    value={aboutMe}
                    onChangeText={aboutChangeHandler}
                    maxLength={100}
                    placeholderTextColor={appColor.placeHolder}
                    outlineColor={appColor.placeHolder}
                    contentStyle={styles.contentStyle}
                    outlineStyle={styles.outlineStyle}
                    style={styles.input}
                    onFocus={() => setFocusedField("about")}
                    onBlur={() => setFocusedField(null)}
                    activeOutlineColor={
                      focusedField === "about"
                        ? appColor.primary_new
                        : appColor.placeHolder
                    }
                  />

                  <View style={styles.spacer} />

                  {/* Next Button */}
                  <Button
                    text={t("Texts.CreateProfile.Next")}
                    style={styles.continueButtonMain}
                    disabled={btnDisabled}
                    onPress={btnContinueHandler}
                    loader={isButtonLoader}
                  />

                  <View style={styles.spacer} />
                </>
              </ScrollView>
            </>
          )}

          {renderEmailSuccess()}

          {renderPhoneSuccess()}

          {renderImageUploadFail()}

          {renderImageOptions()}
        </KeyboardAvoidingView>
      </BaseView>
    </SafeAreaView>
  );
};

export default UpdateProfile;
