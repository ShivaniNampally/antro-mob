import React, { useCallback, useEffect, useState } from "react";
import {
  CameraOptions,
  launchCamera,
  launchImageLibrary,
} from "react-native-image-picker";
import { Divider, Toast } from "native-base";
import { RESULTS } from "react-native-permissions";
import {
  BackHandler,
  Keyboard,
  Platform,
  RefreshControl,
  SafeAreaView,
  StyleSheet,
  TouchableOpacity,
  View,
  ScrollView,
  KeyboardAvoidingView,
  Pressable,
} from "react-native";
import axios from "axios";
import { TextInput } from "react-native-paper";
import { useDispatch, useSelector } from "react-redux";
import RNOtpVerify from "react-native-otp-verify";
import { Camera } from "expo-camera";
import ImagePicker from "react-native-image-crop-picker";
import FastImage from "react-native-fast-image";
import { useTranslation } from "react-i18next";
import { Image } from "react-native-compressor";

//local imports
import {
  Text,
  BaseView,
  Button,
  ActionSheet,
  OTPTextInput,
} from "../../components";
import { appColor } from "../../constants/colors";
import { styles } from "./styles";
import { Validations } from "../../utils/validation";
import { normalize, WINDOW_HEIGHT } from "../../utils/normalize";
import {
  CameraIcon,
  Close_New,
  ErrorIcon,
  ImgPlaceholder,
  Success,
} from "../../assets/svg";
import { openAppSettings } from "../../utils";
import { Config } from "../../api/config";
import EmailInput from "../../components/EmailInput";
import Modal from "../../components/modal";
import PhoneInputNomal from "../../components/PhoneInputNomal";
import { apiService } from "../../api/apiservice";
import { setUserData, updateUserDataField } from "../../redux/reducers/login";
import { handleTokenExpiry } from "../../utils/functions";
import CreateProfileSkeleton from "../../components/skeleton/profileSkeleton";

const UserDetails = ({ navigation, route }: any) => {
  const { t } = useTranslation();
  const { comingFrom } = route?.params;
  const dispatch = useDispatch();
  const { user_data, access } = useSelector((state: any) => state.login);
  const [isButtonLoading, setIsButtonLoading] = useState(false);
  const [loader, setLoader] = useState(false);
  const [intialLoader, setIntialLoader] = useState(false);
  const [phoneLoader, setPhoneLoader] = useState(false);
  const [emailLoader, setEmailLoader] = useState(false);
  const [btnDisabled, setBtnDisabled] = useState(true);
  const [userImage, setUserImage] = useState({
    uri: "",
    fileName: "",
    type: "",
  });
  const [profilePictureError, setProfilePictureError] = useState(false);
  const [username, setUsername] = useState("");
  const [emailError, setEmailError] = useState("");
  const [phoneError, setPhoneError] = useState("");
  const [otpText, setOtpText] = useState<string>("");
  const [showOtpInputs, setShowOtpInputs] = useState(false);
  const [OtpError, setOtpError] = useState(false);
  const [showPhoneotpModal, setShowPhoneotpModal] = useState(false);
  const [phoneVerified, setPhoneVerified] = useState(false);
  const [isPhoneAvailable, setIsPhoneAvailable] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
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
  const [isProfileImageUpdated, setIsProfileImageUpdated] = useState(false);
  const [isEmailVerifyDisabled, setIsEmailVerifyDisabled] = useState(false);
  const [isPhoneVerifyDisabled, setIsPhoneVerifyDisabled] = useState(false);
  const [originalData, setOriginalData] = useState({
    fullName: "",
    emailAddress: "",
    phone: "",
    profileImage: "",
  });
  const [fullName, setFullName] = useState("");
  const [emailAddress, setEmailAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [oldemailAddress, setoldEmailAddress] = useState("");
  const [oldphone, setoldPhone] = useState("");
  const [profileImage, setProfileImage] = useState("");
  const [imageError, setImageError] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);

  const isOrganisationEmpty =
    !user_data?.organisation ||
    Object.keys(user_data.organisation).length === 0;
  const [hasUserMadeUpdateIntent, setHasUserMadeUpdateIntent] = useState(false);

  useEffect(() => {
    setoldEmailAddress(user_data?.email);
    setoldPhone(user_data?.phone_number);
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

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setShowEmailOtpInputs(false);
    setShowOtpInputs(false);
    setUserImage({ uri: "", fileName: "", type: "" });
    fetchUserDetails();
  }, []);

  useEffect(() => {
    const fetchDataAndCheckConditions = async () => {
      try {
        setIntialLoader(true);
        await fetchUserDetails();
        setIntialLoader(false);
        if (user_data?.email === "" || emailAddress === "") {
          if (comingFrom !== "user_details") {
            Toast.show({
              description: "Please update your email for " + comingFrom,
            });
          }
        }
      } catch (error) {
        console.error("Error fetching data or checking conditions:", error);
      }
    };

    fetchDataAndCheckConditions();
  }, []);
  useEffect(() => {
    const normalizedPhone =
      phone !== "" ? (phone?.startsWith("+91") ? phone : `+91${phone}`) : "";
    const isEmailChanged = emailAddress !== oldemailAddress;
    const isPhoneChanged = normalizedPhone !== oldphone;
    const isImageUploaded = userImage?.uri !== "";
    const isEmailValid = Validations.isValidEmail(emailAddress);
    const isPhoneValid = phone?.length === 10 && /^\d{10}$/.test(phone);

    let canEnable = false;

    const hasAnyChange = isEmailChanged || isPhoneChanged || isImageUploaded;

    if (!hasAnyChange || !hasUserMadeUpdateIntent) {
      setBtnDisabled(true);
      return;
    }

    if (isEmailChanged && (!isEmailValid || !emailVerified)) {
      setBtnDisabled(true);
      return;
    }

    if (isPhoneChanged && (!isPhoneValid || !phoneVerified)) {
      setBtnDisabled(true);
      return;
    }

    // ✅ If all changed fields are valid and verified
    canEnable = true;
    setBtnDisabled(!canEnable);
  }, [
    emailVerified,
    phoneVerified,
    fullName,
    userImage,
    phone,
    emailAddress,
    user_data,
    oldemailAddress,
    oldphone,
    hasUserMadeUpdateIntent,
  ]);
  useEffect(() => {
    if (userImage?.uri && userImage?.uri?.startsWith("file://")) {
      setImageLoaded(true);
    } else {
      setImageLoaded(false);
    }
  }, [userImage?.uri, originalData?.profileImage]);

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
            fileName: details?.fileName,
            type: details?.type,
          });
          setProfileImage(compressedImage);
          setHasUserMadeUpdateIntent(true);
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
          setProfileImage(details?.uri);
          // });
          setHasUserMadeUpdateIntent(true);
        }
        setIsProfileImageUpdated(true);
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
            setUserImage({
              uri: compressedImage,
              fileName: details?.fileName,
              type: details?.type,
            });
            setProfileImage(compressedImage);
            setHasUserMadeUpdateIntent(true);
          } else {
            setUserImage({
              uri: details?.uri,
              fileName: details?.fileName,
              type: details?.type,
            });
            setProfileImage(details?.uri);
            setHasUserMadeUpdateIntent(true);
          }
          setIsProfileImageUpdated(true);
        }
      })
      .catch((error: any) => {
        setLoader(false);
      });
  };
  const fullNameHandler = (text: string) => {
    const formattedInput = text?.replace(/[^a-zA-Z\s]/g, "");
    setFullName(formattedInput);
    setHasUserMadeUpdateIntent(true);
  };

  const handlePhoneChange = (text: any) => {
    const formattedInput = text.replace(/[^a-zA-Z0-9 ]/g, "");
    const prevPhone = user_data.phone_number?.replace(/^(\+91)/, "");
    setPhoneVerified(prevPhone === formattedInput);
    setPhone(formattedInput);
    setShowOtpInputs(false);
    setIsPhoneAvailable(false);
    setIsEmailIdAvaialable(false);
    setIsPhoneVerifyDisabled(false);
    phoneError && setPhoneError("");
    setHasUserMadeUpdateIntent(true);
  };

  const handleEmailChange = (text: string) => {
    const normalizedText = text?.toLowerCase();
    setEmailAddress(normalizedText);
    setEmailVerified(user_data?.email?.toLowerCase() === normalizedText);
    setShowEmailOtpInputs(false);
    setIsPhoneAvailable(false);
    setIsEmailIdAvaialable(false);
    setIsEmailVerifyDisabled(false);
    emailError && setEmailError("");
    setHasUserMadeUpdateIntent(true);
  };

  const callResendActionEmail = () => {
    setotpReset(true);
    setOtpText("");
    if (Validations.isValidEmail(emailAddress) !== false) {
      checkUserDataAvailability("email", emailAddress);
    } else {
      setShowEmailOtpInputs(false);
      setIsPhoneAvailable(false);
    }
    setTimeout(() => {
      setotpReset(false);
      setemailOtpError(false);
    }, 200);
  };

  const callResendActionPhone = () => {
    setphoneotpReset(true);
    setOtpText("");
    if (phone?.length > 9) {
      checkUserDataAvailability("phone", "+91" + phone);
    } else {
      setShowOtpInputs(false);
      setIsPhoneAvailable(false);
    }
    setTimeout(() => {
      setphoneotpReset(false);
      setOtpError(false);
    }, 200);
  };

  const handleBackButton = () => {
    navigation.goBack();
  };

  const checkName = () => {
    invokeLaunchCamera();
  };

  const checkEmailVerified = () => {
    return (
      user_data?.is_email_verified_ind &&
      user_data.email === emailAddress &&
      user_data.email !== ""
    );
  };

  const checkPhoneVerified = () => {
    const normalizedPhone = phone.startsWith("+91") ? phone : `+91${phone}`;
    return (
      user_data?.is_phone_number_verified_ind &&
      user_data.phone_number === normalizedPhone &&
      user_data.phone_number !== ""
    );
  };

  /**
   * API implementation methods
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
        setRefreshing(false);
        if (response?.status === 200) {
          const userData = response?.data?.data;
          setOriginalData({
            fullName: userData?.fullName,
            emailAddress: userData?.email,
            phone: userData?.phone_number,
            profileImage: userData?.image,
          });
          setFullName(userData?.full_name);
          setEmailAddress(userData?.email);
          setPhone(userData?.phone_number);
          setProfileImage(userData?.image);
          setUsername(userData?.username);
          setPhoneVerified(userData?.is_phone_number_verified_ind);
          setEmailVerified(userData?.is_email_verified_ind);
          dispatch(
            updateUserDataField({
              field: "full_name",
              value: userData?.full_name,
            })
          );

          dispatch(
            updateUserDataField({
              field: "email",
              value: userData?.email,
            })
          );
          dispatch(
            updateUserDataField({
              field: "is_email_verified_ind",
              value: userData?.is_email_verified_ind,
            })
          );
          dispatch(
            updateUserDataField({
              field: "phone_number",
              value: userData.phone_number,
            })
          );
          dispatch(
            updateUserDataField({
              field: "is_phone_number_verified_ind",
              value: userData?.is_phone_number_verified_ind,
            })
          );
          dispatch(
            updateUserDataField({
              field: "image",
              value: userData?.image,
            })
          );
          setHasUserMadeUpdateIntent(false);
          setBtnDisabled(true);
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
  const updateUserImage = async () => {
    const formData: FormData = new FormData();
    formData.append("image", {
      uri:
        Platform.OS === "ios"
          ? userImage?.uri.replace("file://", "")
          : userImage?.uri,
      name: userImage?.fileName,
      type: userImage?.type,
    });
    await axios({
      url: Config.BaseURL + Config.EndPoints.UpdateUserImage,
      method: "PUT",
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
      .then(async (response: any) => {
        setLoader(false);
        if (response?.status === 200) {
          setProfileImage(response?.data?.data?.image);
          dispatch(
            updateUserDataField({
              field: "image",
              value: response?.data?.data?.image,
            })
          );
          await updateUserDetails();
        } else {
          setShowImageError(true);
          setLoader(false);
        }
      })
      .catch((error) => {
        setLoader(false);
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

  const checkUserDataAvailability = async (type: string, value: string) => {
    let endpoint =
      Config.EndPoints.DataExistingCheck + "?type=" + type + "&value=" + value;
    if (type == "phone") {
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
        setLoader(false);
        if (response?.status == 200) {
          if (response?.data?.data?.data_available) {
            if (type == "phone") {
              setIsPhoneAvailable(false);
              updateContactDetails("phone", value);
            }
            if (type == "email") {
              setIsEmailIdAvaialable(false);
              updateContactDetails("email", value);
            }
          } else {
            if (type == "phone") {
              setIsPhoneAvailable(true);
              setShowOtpInputs(false);
            }
            if (type == "email") {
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
      .catch((error: any) => {
        setLoader(false);
        setIsPhoneAvailable(false);
        setShowOtpInputs(false);
        setIsEmailIdAvaialable(false);
        setShowEmailOtpInputs(false);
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

  const updateContactDetails = async (type?: any, value?: any) => {
    let payload = null;
    if (type == "email") {
      payload = {
        verification_type: type,
        email: !emailVerified ? emailAddress : "",
      };
    } else if (type == "phone") {
      payload = {
        verification_type: type,
        phone_number: !phoneVerified && phone.length > 9 ? value : "",
      };
    }
    await apiService
      .post({
        endPoint: `${Config.BaseURL}${Config.EndPoints.AccountUpdate}`,
        withCredentials: true,
        payload: payload,
      })
      .then((response) => {
        if (response?.status == 200) {
          if (type == "phone") {
            setShowOtpInputs(true);
            setOtpError(false);
            setIsPhoneAvailable(false);
          } else if (type == "email") {
            setShowEmailOtpInputs(true);
            setemailOtpError(false);
            setIsEmailIdAvaialable(false);
          }
        } else {
          Toast?.show({ description: response?.data?.data?.message });
          setShowOtpInputs(false);
          setOtpText("");
          setOtpError(false);
          setIsPhoneAvailable(false);
        }
      })
      .catch((error: any) => {
        if (type == "phone") {
          setIsPhoneAvailable(true);
          setShowOtpInputs(false);
        }
        if (type == "email") {
          setIsEmailIdAvaialable(true);
          setShowEmailOtpInputs(false);
        }
        setOtpText("");
        setOtpError(false);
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

  const verifyProfileOTP = async (type?: any) => {
    if (type == "email") {
      setEmailLoader(true);
    } else {
      setPhoneLoader(true);
    }
    let payload: any = null;
    if (type == "email") {
      payload = {
        otp: Number(emailotpText),
        verification_type: type,
        email: emailAddress,
      };
    } else if (type == "phone") {
      payload = {
        otp: Number(otpText),
        verification_type: type,
        phone_number: "+91" + phone,
      };
    }
    await apiService
      .post({
        endPoint: `${Config.BaseURL}${Config.EndPoints.VerifyAccountUpdate}`,
        withCredentials: true,
        payload: payload,
      })
      .then((response) => {
        if (response?.status == 200) {
          if (type == "phone") {
            setPhoneLoader(false);
            const normalizedPhone = phone.startsWith("+91")
              ? phone
              : `+91${phone}`;

            dispatch(
              updateUserDataField({
                field: "phone_number",
                value: normalizedPhone,
              })
            );
            dispatch(
              updateUserDataField({
                field: "is_phone_number_verified_ind",
                value: true,
              })
            );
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
            dispatch(
              updateUserDataField({ field: "email", value: emailAddress })
            );
            dispatch(
              updateUserDataField({
                field: "is_email_verified_ind",
                value: true,
              })
            );
            setShowEmailotpModal(true);
            setEmailVerified(true);
            setShowEmailOtpInputs(false);
            setemailOtpError(false);
            setemailOtpText("");
            setotpReset(true);
            setIsEmailIdAvaialable(false);
            setTimeout(() => {
              setShowEmailotpModal(false);
            }, 2000);
          }
        } else {
          Toast?.show({ description: response?.data?.message });
          setLoader(false);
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
      .catch((error: any) => {
        setLoader(false);
        if (type == "phone") {
          setPhoneLoader(false);
          setShowOtpInputs(true);
          setOtpError(true);
          setphoneotpReset(true);
          setOtpText("");
        }
        if (type == "email") {
          setEmailLoader(false);
          setShowEmailOtpInputs(true);
          setemailOtpError(true);
          setotpReset(true);
          setemailOtpText("");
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
    const formData: FormData = new FormData();
    formData.append("full_name", fullName);
    formData.append("email", emailAddress);
    formData.append("phone_number", phone);
    await axios({
      url: Config.BaseURL + Config.EndPoints.AccountUserDetails,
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
        setLoader(false);
        if (response?.status === 200) {
          setIsProfileImageUpdated(false);
          dispatch(
            setUserData({
              ...user_data,
              full_name: fullName,
              image: profileImage,
            })
          );
          setProfileImage(user_data?.image);
          Toast.show({
            description: response?.data?.message,
          });
          setHasUserMadeUpdateIntent(false);
          // setBtnDisabled(true);
          navigation.goBack();
        } else {
          setShowImageError(true);
          setLoader(false);
        }
      })
      .catch((error: any) => {
        setLoader(false);
        setShowImageError(true);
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

  const btnContinueHandler = async () => {
    setIsButtonLoading(true);
    try {
      if (userImage?.uri !== "") {
        await updateUserImage();
      } else {
        await updateUserDetails();
      }
    } catch (error) {
      setIsButtonLoading(false);
      Toast.show({
        description: "An error occurred. Please try again.",
      });
    } finally {
      setIsButtonLoading(false);
    }
  };
  const handleEmailVerify = () => {
    setotpReset(true);
    setemailOtpText("");
    setemailOtpError(false);
    if (Validations.isValidEmail(emailAddress) !== false) {
      checkUserDataAvailability("email", emailAddress);
      setIsEmailVerifyDisabled(true);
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
      let phoneNum = "";
      if (phone?.includes("+91")) phoneNum = phone;
      else phoneNum = "+91" + phone;
      checkUserDataAvailability("phone", phoneNum);
      setIsPhoneVerifyDisabled(true);
    } else {
      setShowOtpInputs(false);
      setIsPhoneAvailable(false);
      setIsEmailVerifyDisabled;
      false;
    }
  };
  /**
   * UI methods implementation
   */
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
  };
  const renderImageSection = () => {
    return (
      <View style={styles.marginTop}>
        <Pressable onPress={checkName}>
          <View style={styles.imageWrapper}>
            {!imageLoaded && (
              <ImgPlaceholder
                style={styles.profileImage}
                width={WINDOW_HEIGHT * 0.15}
                height={WINDOW_HEIGHT * 0.15}
              />
            )}
            {userImage?.uri ? (
              <FastImage
                source={{ uri: userImage.uri }}
                style={[styles.profileImage, StyleSheet.absoluteFill]}
                resizeMode={FastImage.resizeMode.cover}
                onLoadEnd={() => setImageLoaded(true)}
              />
            ) : originalData?.profileImage && !intialLoader ? (
              <FastImage
                source={{ uri: originalData.profileImage }}
                style={[styles.profileImage, StyleSheet.absoluteFill]}
                resizeMode={FastImage.resizeMode.cover}
                onLoadEnd={() => setImageLoaded(true)}
              />
            ) : null}

            {imageLoaded && <CameraIcon style={styles.camIcon} />}
          </View>
        </Pressable>
      </View>
    );
  };

  const renderEmailSuccess = () => (
    <>
      <Modal
        isModalVisible={showEmailotpModal}
        child={
          <>
            <View style={styles.modalView}>
              <Success style={styles.successIcon} width={100} height={70} />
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
              <Success style={styles.successIcon} width={100} height={70} />
              <Text style={styles.successMsg}>
                {t("Texts.AdditionalDetails.Verified_PHONE_MSG")}
              </Text>
            </View>
          </>
        }
      />
    </>
  );
  const removeImage = () => {
    setUserImage({ uri: "", fileName: "", type: "" });
    setShowImageOptions(false);
  };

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
        {userImage?.uri !== "" && (
          <Divider
            bg={appColor.primary_light}
            width={"90%"}
            style={styles.headerSection}
          />
        )}
        {userImage?.uri !== "" && (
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
        title={t("Texts.AccountDetails.AccountDetails")}
        onBackButtonPress={handleBackButton}
      >
        <KeyboardAvoidingView style={styles.container}>
          <ScrollView
            mb={"10"}
            nestedScrollEnabled
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
            }
            showsVerticalScrollIndicator={false}
          >
            {intialLoader ? (
              <CreateProfileSkeleton fieldCount={5} showImage={true} />
            ) : (
              <>
                {renderImageSection()}

                {profilePictureError && (
                  <Text style={styles.profileErrorLabel}>
                    {t("Texts.CreateProfile.Validations.ProfilePic")}
                  </Text>
                )}
                <TextInput
                  mode="outlined"
                  placeholder={t("Texts.UserDetails.UserName")}
                  value={username}
                  maxLength={30}
                  placeholderTextColor={appColor.placeHolder}
                  outlineColor={appColor.placeHolder}
                  activeOutlineColor={appColor.primary_new}
                  outlineStyle={styles.outlineStyle}
                  editable={false}
                  style={{ backgroundColor: appColor.lighterGrey }}
                />
                <View style={styles.spacer} />
                <TextInput
                  mode="outlined"
                  placeholder={t("Texts.UserDetails.FullName")}
                  value={fullName}
                  onChangeText={(text) => {
                    fullNameHandler(text);
                  }}
                  maxLength={30}
                  placeholderTextColor={appColor.placeHolder}
                  outlineColor={appColor.placeHolder}
                  activeOutlineColor={appColor.primary_new}
                  outlineStyle={styles.outlineStyle}
                  editable={false}
                  style={{ backgroundColor: appColor.lighterGrey }}
                />

                <View style={styles.spacer} />
                <EmailInput
                  placeholder={t("Texts.CreateProfile.EmailLabel")}
                  inputLabel=""
                  containerStyle={styles.containerStyle}
                  style={styles.phoneInput}
                  emailAddress={emailAddress}
                  onChange={handleEmailChange}
                  errorMessage={emailError && emailError}
                  isReadOnly={isOrganisationEmpty ? false : true}
                  onVerifyPress={handleEmailVerify}
                  isVerified={checkEmailVerified()}
                  isVerifyDisabled={isEmailVerifyDisabled}
                  maxLength={50}
                  isFocused={true}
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
                <PhoneInputNomal
                  placeholder={t("Texts.CreateProfile.PhoneNumber")}
                  inputLabel=""
                  containerStyle={styles.phoneContainerStyle}
                  style={styles.phoneInput}
                  phoneNumber={phone?.replace(/^(\+91)/, "")}
                  onChange={handlePhoneChange}
                  errorMessage={phoneError && phoneError}
                  isReadOnly={isOrganisationEmpty ? false : true}
                  onVerifyPress={handlePhoneVerify}
                  isVerified={checkPhoneVerified()}
                  isVerifyDisabled={isPhoneVerifyDisabled}
                  keyboardType={"number-pad"}
                  maxLength={10}
                  isFocused={true}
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

                <View style={styles.space} />
                {isOrganisationEmpty ? (
                  <Button
                    text={t("Texts.AdditionalDetails.Update")}
                    style={styles.continueButtonMain}
                    disabled={btnDisabled}
                    onPress={btnContinueHandler}
                    loader={isButtonLoading}
                  />
                ) : null}
              </>
            )}
          </ScrollView>

          {renderEmailSuccess()}

          {renderPhoneSuccess()}

          {renderImageUploadFail()}

          {isOrganisationEmpty ? renderImageOptions() : null}
        </KeyboardAvoidingView>
      </BaseView>
    </SafeAreaView>
  );
};

export default UserDetails;
