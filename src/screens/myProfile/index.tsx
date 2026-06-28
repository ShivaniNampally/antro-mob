import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  FlatList,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  ImageBackground,
  BackHandler,
  Modal as Model,
  Keyboard,
  Animated,
} from "react-native";
import { Toast, ScrollView as Scroll, Text as Text1 } from "native-base";
import { useDispatch, useSelector } from "react-redux";
import LinearGradient from "react-native-linear-gradient";
import { TextInput } from "react-native-paper";
import { useFocusEffect } from "@react-navigation/native";
import FastImage from "react-native-fast-image";
import RNOtpVerify from "react-native-otp-verify";
import { useTranslation } from "react-i18next";

//local imports
import { Button, BaseView, OTPTextInput } from "../../components";
import { Config, Config as Configuration } from "../../api/config";
import {
  BriefCase,
  Close_New,
  Comment,
  Email,
  Phone,
  Success,
  UserIcon,
  ShareBlack,
  FlipBlack,
} from "../../assets/svg";
import { normalize } from "../../utils/normalize";
import styles from "./styles";
import { appColor } from "../../constants/colors";
import { SCREEN_NAMES } from "../../constants";
import CircularProgress from "../../components/circlularProgress";
import { apiService } from "../../api/apiservice";
import Modal from "../../components/modal";
import EmailInput from "../../components/EmailInput";
import PhoneInputNomal from "../../components/PhoneInputNomal";
import { Validations } from "../../utils/validation";
import BackCard from "../../components/cards/backCard";
import { handleTokenExpiry } from "../../utils/functions";
import ProfileCardSkeleton from "../../components/skeleton/cardSkeleton";
import { setActiveBottomTabIndex } from "../../redux/reducers/login";
import Fonts from "../../constants/fonts";
import { selectPermissions } from "../../redux/reducers/permissions";
import { ProfileField } from "./IMyProfileInterface";
import FlipCard from "../home/Components/FlipCard";

const MyProfile = ({ navigation, route }: any) => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  var profileTemplate: any = null;

  const [opacityAnimation] = useState(new Animated.Value(1));
  const { selectedLanguage } = useSelector(selectPermissions);
  const [intialLoader, setIntialLoader] = useState(false);
  const [loader, setLoader] = useState(false);
  const [isButtonLoader, isSetButtonLoader] = useState<boolean>(false);
  const [profilesList, setProfileList] = useState<any>([]);
  const [selectedProfile, setSelectedProfile] = useState<any>(null);
  const [qrDetails, setQRDetails] = useState("");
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
  const [isEmailVerifyDisabled, setIsEmailVerifyDisabled] = useState(false);
  const [isPhoneVerifyDisabled, setIsPhoneVerifyDisabled] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const [addressError, setAddressError] = useState(false);
  const [cityError, setCityError] = useState(false);
  const [postalcodeError, setPostalcodeError] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [image, setImage] = useState("");
  const [imageType, setImageType] = useState("");
  const [isFlipping, setIsFlipping] = useState(false);
  const [cardSize, setCardSize] = useState({ width: 0, height: 0 });
  const [flippedItems, setFlippedItems] = useState<Record<string, boolean>>({});
  const [flippedItemId, setFlippedItemId] = useState<string | null>(null);

  const [formData, setFormData] = useState<Record<string, string>>(() => {
    const initialData: Record<string, string> = {};

    profilesList?.profile_data?.forEach((field: ProfileField) => {
      if (field?.value === "") {
        initialData[field?.key] = ""; // Only store empty fields
      }
    });

    return initialData;
  });

  const handleLayout = (event: any) => {
    const { width, height } = event.nativeEvent.layout;
    setCardSize({ width, height });
  };

  useEffect(() => {
    if (selectedProfile?.profile_data) {
      const initialData: Record<string, string> = {};
      selectedProfile?.profile_data?.forEach((field: ProfileField) => {
        initialData[field.key] = field.value || "";
      });
      setFormData(initialData);
    }
  }, [selectedProfile?.profile_data]);
  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchUsersProfiles();
  }, []);
  useEffect(() => {
    const backAction = () => {
      navigation.navigate(SCREEN_NAMES.sidemenu);
      dispatch(setActiveBottomTabIndex(4));
      return true;
    };
    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      backAction
    );
    return () => backHandler.remove();
  }, [dispatch, navigation]);
  useFocusEffect(
    React.useCallback(() => {
      const loadData = async () => {
        setIntialLoader(true);
        await fetchUsersProfiles();
        setFlippedItemId("");
        setIntialLoader(false);
      };

      loadData();
    }, [])
  );

  const MIN_LENGTH_CITY = 2;
  const MIN_LENGTH_ADDRESS = 5;
  const MIN_LENGTH_POSTAL_CODE = 6;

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

      selectedProfile?.profile_data?.forEach((field: ProfileField) => {
        const value = field?.value;
        const isEmpty =
          (typeof value === "string" && value?.trim() === "") || value == null;

        if (!field?.optional && isEmpty) {
          requiredFields?.push(field);
        }

        if (field?.optional && isEmpty) {
          optionalFields?.push(field);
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
      selectedProfile,
      phoneVerified,
      emailVerified,
    ])
  );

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

  const resetModalFields = () => {
    setIsEmailIdAvaialable(false);
    setIsPhoneAvailable(false);
    setJobTitle("");
    setCompany("");
    setCity("");
    setAddress("");
    setAboutMe("");
    setPostalCode("");
    setEmailAddress(""), setPhone("");
    setEmailVerified(false), setPhoneVerified(false);
    setShowEmailOtpInputs(false);
    setShowOtpInputs(false);
    setShowEmailotpModal(false);
    setShowPhoneotpModal(false);
    setIsPhoneAvailable(false);
    setIsEmailIdAvaialable(false);
  };

  const handleBackButton = () => {
    navigation.goBack();
  };

  // const handleUserFlipAction = (itemId: string) => {
  //   const isFlipped = flippedItems[itemId];

  //   setFlippedItems((prev) => {
  //     const isFlipped = prev[itemId];

  //     // If it's already flipped, unflip all
  //     if (isFlipped) return {};

  //     // Flip only this one
  //     return { [itemId]: true };
  //   });
  //   if (!isFlipped) {
  //     getProfileItemQRCode(itemId);
  //   }
  // };

  const handleUserFlipAction = (itemId: string) => {
    if (isFlipping) return;

    setFlippedItemId((prevId) => {
      if (prevId === itemId) {
        return null;
      }

      return itemId;
    });
    setIsFlipping(true);

    // Fetch QR only when flipping a new card (not unflipping)
    if (flippedItemId !== itemId) {
      getProfileItemQRCode(itemId);
    }
  };

  const handleCreateNewProfiles = () => {
    navigation.navigate(SCREEN_NAMES.createProfile, {
      comingFrom: "myProfile",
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

  const handlePhoneChange = (item: any) => {
    setShowOtpInputs(false);
    setIsPhoneAvailable(false);
    setIsEmailIdAvaialable(false);
    setPhoneVerified(false);
    phoneError && setPhoneError("");
    setIsPhoneVerifyDisabled(false);
    const formattedInput = item.replace(/[^a-zA-Z0-9 ]/g, "");
    setPhone(formattedInput);
  };

  // const websiteChangehandler = (text: string) => {
  //   setWebsite(Validations.cleanUrl(text));
  // };

  const addressChangehandler = (text: string) => {
    setAddress(Validations.isValidAddress(text));
    setAddressError(false);
  };

  const cityChangehandler = (text: string) => {
    const formattedInput = text.replace(/[^a-zA-Z\s]/g, "");
    setCity(formattedInput);

    setCityError(false);
  };

  const postalcodeChangehandler = (text: string) => {
    const cleanedText = text.replace(/[^0-9]/g, "");
    if (cleanedText === text) {
      setPostalCode(text);
      setPostalcodeError(false);
    }
  };

  const aboutChangeHandler = (text: string) => {
    const formattedText = text.replace(/[^a-zA-Z0-9@:,.&-_()\n ]/g, "");
    setAboutMe(formattedText);
  };

  const callResendActionEmail = (item: any) => {
    setotpReset(true);
    setOtpText("");
    if (Validations.isValidEmail(emailAddress) !== false) {
      checkUserDataAvailability("profile_email", emailAddress, item);
    } else {
      setShowEmailOtpInputs(false);
      setIsPhoneAvailable(false);
    }
    setTimeout(() => {
      setotpReset(false);
      setemailOtpError(false);
    }, 100);
  };

  const callResendActionPhone = (item: any) => {
    setphoneotpReset(true);
    setOtpText("");
    if (phone?.length > 9) {
      checkUserDataAvailability("profile_phone", "+91" + phone, item);
    } else {
      setShowOtpInputs(false);
      setIsPhoneAvailable(false);
    }
    setTimeout(() => {
      setphoneotpReset(false);
      setOtpError(false);
    }, 100);
  };

  const handleEmailVerify = (item: any) => {
    setotpReset(true);
    setemailOtpText("");
    setemailOtpError(false);
    if (Validations.isValidEmail(emailAddress) !== false) {
      checkUserDataAvailability("profile_email", emailAddress, item);
      setIsEmailVerifyDisabled(true); // Disable the email verify button
    } else {
      setShowEmailOtpInputs(false);
      setIsPhoneAvailable(false);
      setIsPhoneVerifyDisabled(false);
    }
  };

  const handlePhoneVerify = (item: any) => {
    setphoneotpReset(true);
    setOtpText("");
    setOtpError(false);
    if (phone?.length > 9) {
      checkUserDataAvailability("profile_phone", "+91" + phone, item);
      setIsPhoneVerifyDisabled(true); // Disable the phone verify button
    } else {
      setShowOtpInputs(false);
      setIsPhoneAvailable(false);
      setIsEmailVerifyDisabled(false);
    }
  };

  const onSubmit = async (item: any) => {
    isSetButtonLoader(true);
    try {
      await updateProfile(item);
    } catch (error) {
      isSetButtonLoader(false);
      Toast.show({
        description: "An error occurred while updating your details.",
      });
    } finally {
      isSetButtonLoader(false);
    }
  };
  const handleImagePress = (uri: any, type: any) => {
    setModalVisible(true);
    setImageType(type);
    setImage(uri);
  };
  const handleInputChange = (
    key: string,
    value: string,
    type: "string" | "integer"
  ) => {
    let newValue = value;
    if (type === "integer") {
      newValue = value.replace(/[^0-9]/g, "");
    }

    setFormData((prevData) => ({
      ...prevData,
      [key]: newValue,
    }));
  };

  const renderAlias = (item: any) => {
    if (item?.alias_nn?.includes(" ")) {
      const [firstName, lastName] = item?.alias_nn.split(" ");
      return (
        <Text numberOfLines={1} ellipsizeMode="tail" style={styles.firstName}>
          {firstName} <Text style={styles.lastName}>{lastName}</Text>
        </Text>
      );
    }
    return <Text style={styles.firstName}>{item?.alias_nn}</Text>;
  };

  const renderTemplateElements = (item: any) => {
    if (
      !profileTemplate?.template_data?.elements ||
      !cardSize.width ||
      !cardSize.height
    )
      return null;

    const scaleX = cardSize.width / TEMPLATE_WIDTH;
    const scaleY = cardSize.height / TEMPLATE_HEIGHT;

    return profileTemplate.template_data.elements.map((element: any) => {
      const { id, type, text, value, styles: elStyles, position } = element;

      // Skip profileImage and companyLogo — render them using the existing logic
      if (id === "profileImage" || id === "companyLogo") return null;

      const commonStyle: any = {
        position: "absolute",
        left: position?.x * scaleX,
        top: position?.y * scaleY,
        width: elStyles?.width ? elStyles.width * scaleX : undefined,
        height: elStyles?.height ? elStyles.height * scaleY : undefined,
        fontSize: elStyles?.fontSize
          ? elStyles.fontSize * Math.min(scaleX, scaleY)
          : undefined,
        borderRadius: elStyles?.borderRadius
          ? elStyles.borderRadius * Math.min(scaleX, scaleY)
          : undefined,
        color: elStyles?.color,
        fontWeight: elStyles?.fontWeight,
        textAlign: elStyles?.textAlign,
        // Include any other needed styles here
      };

      if (type === "image") {
        return (
          <FastImage
            key={id}
            source={{ uri: value }}
            style={commonStyle}
            resizeMode={FastImage.resizeMode.cover}
          />
        );
      }

      if (type === "text") {
        let displayText = text;

        // Replace default values with dynamic data
        if (id === "name") {
          displayText = item?.alias_nn || text;
        } else if (id === "email") {
          displayText = item?.email || text;
        } else if (id === "phone") {
          displayText = item?.phone_number || text;
        }

        return (
          <Text key={id} style={commonStyle}>
            {displayText}
          </Text>
        );
      }

      return null;
    });
  };

  const TEMPLATE_WIDTH = 450;
  const TEMPLATE_HEIGHT = 250;

  const getElementStyleById = (id: string) => {
    const element = profileTemplate?.template_data?.elements?.find(
      (el: any) => el.id === id
    );
    if (!element || !cardSize.width || !cardSize.height) return {};

    const scale = Math.min(
      cardSize.width / TEMPLATE_WIDTH,
      cardSize.height / TEMPLATE_HEIGHT
    );

    return {
      position: "absolute",
      left: element.position?.x * scale + 15,
      top: element.position?.y * scale,
      width: element.styles?.width ? element.styles.width * scale : undefined,
      height: element.styles?.height
        ? element.styles.height * scale
        : undefined,
      borderRadius: element.styles?.borderRadius
        ? element.styles.borderRadius * scale
        : undefined,
      fontSize: element.styles?.fontSize
        ? element.styles.fontSize * scale
        : undefined,
      color: element.styles?.color,
      fontWeight: element.styles?.fontWeight,
      fontFamily: element.styles?.fontFamily,
      textAlign: element.styles?.textAlign,
    };
  };

  /**
   * API methods implementations
   */
  const fetchUsersProfiles = async () => {
    await apiService
      .get({
        endPoint: `${Configuration.BaseURL}${Configuration.EndPoints.Profiles}`,
        withCredentials: true,
      })
      .then((response) => {
        if (response?.status == 200) {
          setRefreshing(false);
          const newData = response?.data?.data?.map((item: any) => ({
            ...item,
            isFlipped: false,
          }));
          setProfileList(newData);
        } else {
          setRefreshing(false);
        }
      })
      .catch((error) => {
        setRefreshing(false);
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

  const getProfileItemQRCode = async (id: any) => {
    await apiService
      .get({
        endPoint: `${Configuration.BaseURL}${Configuration.EndPoints.GetQRCode}${id}/`,
        withCredentials: true,
      })
      .then((response: any) => {
        if (response.status == 200) {
          setQRDetails(response?.data?.data);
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

  const checkUserDataAvailability = async (
    type: string,
    value: string,
    item: any
  ) => {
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
          const isVerifiedLocal = response?.data?.data?.is_verified;
          if (response?.data?.data?.data_available) {
            if (type == "profile_phone") {
              if (isVerifiedLocal) {
                setPhoneVerified(true);
                setShowOtpInputs(false);
              } else {
                setShowOtpInputs(true);
                setIsPhoneAvailable(false);
              }
              updateProfileData("phone", value, item, isVerifiedLocal);
            }
            if (type == "profile_email") {
              if (isVerifiedLocal) {
                setShowEmailOtpInputs(false);
                setEmailVerified(true);
              } else {
                setShowEmailOtpInputs(true);
                setIsEmailIdAvaialable(false);
              }
              updateProfileData("email", value, item, isVerifiedLocal);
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
    type: any,
    value: any,
    item: any,
    isVerified?: boolean
  ) => {
    let payload: any = null;
    if (type == "email") {
      payload = {
        profile_id: item?.profile_id,
        email: value,
      };
    } else if (type == "phone") {
      payload = {
        profile_id: item?.profile_id,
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

  const verifyProfileOTP = async (type: any, item: any) => {
    setLoader(true);
    let payload = {
      id: item?.profile_id,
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
        if (type == "phone") {
          setShowOtpInputs(true);
          setOtpError(true);
          setphoneotpReset(true);
          setOtpText("");
        }
        if (type == "email") {
          setShowEmailOtpInputs(true);
          setemailOtpError(true);
          setotpReset(true);
          setemailOtpText("");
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

  const updateProfile = async (item: any) => {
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
      profile_id: item?.profile_id,
      about: aboutMe,
      address: address,
      city: city,
      country: "IN",
      postal_code: postalCode,
      profile_created: true,
      profile_data: updatedProfileData,
    };
    const params = Object.fromEntries(
      Object.entries(allParams).filter(
        ([key, value]) =>
          value !== null &&
          value !== undefined &&
          value !== "" &&
          key !== "profile_created" // Exclude profile_created from being filtered out
      )
    );
    await apiService
      .patch({
        endPoint: `${Config.BaseURL}${Config.EndPoints.CreateProfile}`,
        withCredentials: true,
        payload: params,
      })
      .then((response) => {
        if (response?.status == 200) {
          setShowProfileModal(false);
          fetchUsersProfiles();
          resetModalFields();
        } else {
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
  };

  /**
   * UI Methods
   */
  const renderCardFooter = (item: any) => {
    const handleShareProfile = () => {
      if (!item?.Profile_Verification?.disabled) {
        navigation.navigate(SCREEN_NAMES.shareprofile, {
          profile: item,
        });
      }
    };
    return (
      <View style={styles.footer}>
        <View style={styles.headerLeft}>
          <TouchableOpacity
            onPress={() => {
              navigation.navigate(SCREEN_NAMES.viewProfile, {
                ProfileID: item?.antro_id,
                id: item?.profile_id,
                comingFrom: "view",
              });
            }}
            style={styles.row}
          >
            <Comment style={[styles.chatIcon]} />
            <Text style={styles.count}>{item?.all_comments_count}</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          onPress={() => {
            if (
              item?.completion_percentage !== 100 &&
              !item?.Profile_Verification?.is_corporate_ind
            )
              setShowProfileModal(true);
            setSelectedProfile(item);
          }}
          style={styles.percentageButton}
        >
          {item?.completion_percentage !== 100 ? (
            <CircularProgress
              progress={Math.floor(Number(item?.completion_percentage))}
              size={normalize(30)}
            />
          ) : (
            <CircularProgress
              progress={Math.floor(Number(item?.completion_percentage))}
              size={normalize(30)}
              progressCircleColor={appColor.green}
              labelColor={appColor.green}
            />
          )}
        </TouchableOpacity>

        <TouchableOpacity
          onPress={handleShareProfile}
          style={styles.shareButton}
        >
          <ShareBlack />
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => handleUserFlipAction(item?.profile_id)}
        >
          <FlipBlack />
        </TouchableOpacity>
      </View>
    );
  };

  const renderProfileHeader = (item: any) => (
    <View style={styles.profileHeader}>
      <View style={styles.companyLogoContainer}>
        {item?.Profile_Verification?.is_corporate_ind &&
          item?.company_logo !== null && (
            <TouchableOpacity
              onPress={() => handleImagePress(item?.company_logo, "company")}
            >
              <FastImage
                source={{ uri: item?.company_logo }}
                style={styles.companyImage}
                resizeMode={FastImage.resizeMode.contain}
              />
            </TouchableOpacity>
          )}
      </View>

      <View style={styles.profileInfoContainer}>
        <View style={styles.profileImageContainer}>
          {item?.image ? (
            <TouchableOpacity
              onPress={() => handleImagePress(item?.image, "user")}
            >
              <FastImage
                source={{ uri: item?.image }}
                style={styles.cardImage}
                resizeMode={FastImage.resizeMode.cover}
              />
            </TouchableOpacity>
          ) : (
            <UserIcon
              width={normalize(42)}
              height={normalize(42)}
              style={styles.icon}
            />
          )}
        </View>
        <View
          style={
            item?.designation !== null &&
            item?.designation !== "" &&
            item?.designation
              ? styles.profileTextContainer
              : styles.profileNameContainer
          }
        >
          {renderAlias(item)}
          {item?.designation !== "" &&
            item?.designation !== null &&
            item?.designation && (
              <Text
                style={styles.userDesignation}
                numberOfLines={1}
                ellipsizeMode="tail"
              >
                {item?.designation}
              </Text>
            )}
          <View style={styles.lineDivider} />
        </View>
      </View>
    </View>
  );

  const renderContactInfo = (item: any) => (
    <View style={styles.phoneContainer}>
      {item?.company_name &&
        item?.company_name !== null &&
        item?.company_name !== "" && (
          <View style={styles.phoneRow}>
            <BriefCase style={selectedLanguage == "ar" && styles.margin} />
            <Text
              style={{
                ...styles.userRole,
                width: "72%",
              }}
              numberOfLines={1}
              ellipsizeMode="tail"
            >
              {item?.company_name}
            </Text>
          </View>
        )}

      {item?.phone_number && item?.phone_number !== null && (
        <View
          style={
            (item?.company_name == "" || item.company_name == null) &&
            (item?.email == "" || item?.email == null)
              ? styles.phoneRow
              : styles.contactRow
          }
        >
          <Email style={selectedLanguage == "ar" && styles.margin} />
          <Text style={styles.userRole}>{item?.phone_number}</Text>
        </View>
      )}
      {item?.email !== "" && item?.email && (
        <View
          style={
            (item?.company_name == "" || item?.company_name == null) &&
            (item?.phone_number == "" || item?.phone_number == null)
              ? styles.phoneRow
              : styles.contactRow
          }
        >
          <Phone style={selectedLanguage == "ar" && styles.margin} />
          <Text
            style={{ ...styles.userRole, width: "72%" }}
            numberOfLines={1}
            ellipsizeMode="tail"
          >
            {item?.email}
          </Text>
        </View>
      )}
    </View>
  );

  const renderCustomProfileHeader = (item: any) => (
    <View>
      <View>
        {item?.Profile_Verification?.is_corporate_ind &&
          item?.company_logo &&
          cardSize.width > 0 && (
            <TouchableOpacity
              onPress={() => handleImagePress(item?.company_logo, "company")}
              // style={getElementStyleById("companyLogo")}
            >
              <FastImage
                source={{ uri: item?.company_logo }}
                style={getElementStyleById("companyLogo")}
                resizeMode={FastImage.resizeMode.cover}
              />
            </TouchableOpacity>
          )}
      </View>

      <View>
        <View>
          {
            item?.image && cardSize.width > 0 && cardSize.height > 0 && (
              <TouchableOpacity
                onPress={() => handleImagePress(item?.image, "user")}
              >
                <FastImage
                  source={{ uri: item?.image }}
                  style={getElementStyleById("profileImage")}
                  resizeMode={FastImage.resizeMode.cover}
                />
              </TouchableOpacity>
            )
            // : (
            //   <UserIcon
            //     style={getElementStyleById("profileImage")}
            //     width={
            //       getElementStyleById("profileImage")?.width || normalize(42)
            //     }
            //     height={
            //       getElementStyleById("profileImage")?.height || normalize(42)
            //     }
            //   />
            // )
          }
        </View>
        <View
          style={
            item?.designation
              ? styles.profileTextContainer
              : styles.profileNameContainer
          }
        >
          {/* {renderAlias()} */}
          {item?.designation && (
            <Text
              style={styles.userDesignation}
              numberOfLines={1}
              ellipsizeMode="tail"
            >
              {item?.designation}
            </Text>
          )}
          {/* {(item?.designation || item?.alias_nn) && (
            <View style={styles.lineDivider} />
          )} */}
        </View>
      </View>
    </View>
  );

  const renderFrontCard = (item: any) => {
    profileTemplate = item?.template_preference?.selected_template_fk;
    if (intialLoader) {
      return <ProfileCardSkeleton />;
    } else {
      if (item?.Profile_Verification?.is_disabled_ind) {
        return (
          <View style={styles.cardContainer}>
            <View style={styles.disablebackground}>
              <View style={styles.profileHeader}>
                <View
                  style={[
                    styles.companyLogoContainer,
                    { top: "30%", right: normalize(20) },
                  ]}
                >
                  {item?.Profile_Verification?.is_corporate_ind &&
                    item?.company_logo !== null && (
                      <TouchableOpacity
                        onPress={() =>
                          handleImagePress(item?.company_logo, "company")
                        }
                      >
                        <FastImage
                          source={{ uri: item?.company_logo }}
                          style={styles.companyImage}
                          resizeMode={FastImage.resizeMode.contain}
                        />
                      </TouchableOpacity>
                    )}
                </View>

                <View style={styles.profileInfoContainer}>
                  <View style={styles.profileImageContainer}>
                    {item?.image ? (
                      <TouchableOpacity
                        onPress={() => handleImagePress(item?.image, "user")}
                      >
                        <FastImage
                          source={{ uri: item?.image }}
                          style={styles.cardImage}
                          resizeMode={FastImage.resizeMode.cover}
                        />
                      </TouchableOpacity>
                    ) : (
                      <UserIcon
                        width={normalize(42)}
                        height={normalize(42)}
                        style={styles.icon}
                      />
                    )}
                  </View>
                  <View
                    style={
                      item?.designation !== null &&
                      item?.designation !== "" &&
                      item?.designation
                        ? styles.profileTextContainer
                        : styles.profileNameContainer
                    }
                  >
                    {item?.alias_nn?.includes(" ") ? (
                      <Text
                        numberOfLines={1}
                        ellipsizeMode="tail"
                        style={styles.firstName}
                      >
                        {item?.alias_nn?.split(" ")[0]}{" "}
                        <Text style={styles.lastName}>
                          {item?.alias_nn?.split(" ")[1]}
                        </Text>
                      </Text>
                    ) : (
                      <Text style={styles.firstName}>{item?.alias_nn}</Text>
                    )}
                    {item?.designation !== "" &&
                      item?.designation !== null &&
                      item?.designation && (
                        <Text
                          style={styles.userDesignation}
                          numberOfLines={1}
                          ellipsizeMode="tail"
                        >
                          {item?.designation}
                        </Text>
                      )}
                    {(item?.designation || item?.alias_nn) && (
                      <View style={styles.lineDivider} />
                    )}
                  </View>
                </View>
              </View>

              <View style={styles.phoneContainer}>
                {item?.company_name !== null && item?.company_name !== "" && (
                  <View style={styles.phoneRow}>
                    <BriefCase />
                    <Text
                      style={{
                        ...styles.userRole,
                        width: "100%",
                      }}
                      numberOfLines={1}
                      ellipsizeMode="tail"
                    >
                      {`${item?.company_name} - `}
                      <Text
                        style={{
                          ...styles.userRole,
                          color: appColor.InputError,
                          fontFamily: Fonts.SemiBold,
                        }}
                      >
                        Previous Org
                      </Text>
                    </Text>
                  </View>
                )}

                {item?.phone_number !== null && item?.phone_number !== "" && (
                  <View
                    style={
                      (item?.company_name == "" || item.company_name == null) &&
                      (item?.email == "" || item?.email == null)
                        ? styles.phoneRow
                        : styles.contactRow
                    }
                  >
                    <Email />
                    <Text style={styles.userRole}>{item?.phone_number}</Text>
                  </View>
                )}
                {item?.email !== "" && item?.email !== null && (
                  <View
                    style={
                      (item?.company_name == "" || item.company_name == null) &&
                      (item?.phone_number == "" || item?.phone_number == null)
                        ? styles.phoneRow
                        : styles.contactRow
                    }
                  >
                    <Phone />
                    <Text
                      style={{ ...styles.userRole, width: "72%" }}
                      numberOfLines={1}
                      ellipsizeMode="tail"
                    >
                      {item?.email}
                    </Text>
                  </View>
                )}
              </View>
            </View>
            <View style={styles.footer}>
              <View style={styles.headerLeft}>
                <TouchableOpacity
                  onPress={() => {
                    navigation.navigate(SCREEN_NAMES.viewProfile, {
                      ProfileID: item?.antro_id,
                      id: item?.profile_id,
                      comingFrom: "view",
                    });
                  }}
                  style={styles.row}
                >
                  <Comment style={[styles.chatIcon]} />
                  <Text style={styles.count}>{item?.all_comments_count}</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.headerRight}>
                <TouchableOpacity
                  onPress={() => {
                    if (item?.completion_percentage !== 100)
                      setShowProfileModal(true);
                  }}
                  style={styles.circularProgressButton}
                >
                  {item?.completion_percentage !== 100 ? (
                    <CircularProgress
                      progress={Math.floor(Number(item?.completion_percentage))}
                      size={normalize(30)}
                    />
                  ) : (
                    <CircularProgress
                      progress={Math.floor(Number(item?.completion_percentage))}
                      size={normalize(30)}
                      progressCircleColor={appColor.green}
                    />
                  )}
                </TouchableOpacity>
              </View>
            </View>
          </View>
        );
      } else {
        return (
          <TouchableOpacity
            style={styles.cardContainer}
            activeOpacity={0.5}
            onPress={() => {
              navigation.navigate(SCREEN_NAMES.viewProfile, {
                ProfileID: item?.antro_id,
                id: item?.profile_id,
                comingFrom: "view",
              });
            }}
          >
            <ImageBackground
              resizeMode="cover"
              source={{
                uri:
                  profileTemplate?.background_image || t("Texts.Common.Image"),
              }}
              style={styles.imageBackground}
              onLayout={handleLayout}
            >
              {profileTemplate ? (
                <>
                  {renderCustomProfileHeader(item)}
                  {renderTemplateElements(item)}
                </>
              ) : (
                <>
                  {renderProfileHeader(item)}
                  {renderContactInfo(item)}
                </>
              )}
            </ImageBackground>
            {renderCardFooter(item)}
          </TouchableOpacity>
        );
      }
    }
  };

  const renderBackCard = (item?: any) => {
    const profileTemplate = item?.template_preference?.selected_template_fk;
    // const itemQrDetails = qrDetails;

    return (
      <BackCard
        userName={item?.name_nn}
        qrDetails={qrDetails}
        handleUserFlipAction={() => {
          if (!item?.Profile_Verification?.is_disabled_ind) {
            handleUserFlipAction(item?.profile_id);
          }
        }}
        cardStyle={styles.profileCardView}
        itemDetails={profileTemplate}
      />
    );
  };

  const handleFlipAnimation = () => {
    Animated.timing(opacityAnimation, {
      toValue: 0,
      duration: 100,
      useNativeDriver: true,
    }).start(() => {
      setIsFlipping(true);
    });
  };
  const _renderProfilesLising = (item: any, index: any) => {
    return (
      <FlipCard
        style={{ alignSelf: "center" }}
        perspective={1000} // Reduced perspective value for a more subtle 3D effect
        friction={2} // Increased friction to slow down the flip
        flipHorizontal
        flipVertical={false}
        clickable={false}
        onFlipStart={handleFlipAnimation}
        onFlipEnd={() => setIsFlipping(false)}
        flip={flippedItemId == item.profile_id}
      >
        {renderFrontCard(item)}
        {renderBackCard(item)}
      </FlipCard>
    );
  };

  const renderBottomButtonView = () => {
    if (intialLoader) {
      return <ProfileCardSkeleton />;
    } else {
      return (
        <View style={styles.createNewCard}>
          <Text style={styles.createNewCardLabel}>
            {t("Texts.MyProfiles.Title")}
          </Text>
          <Text style={styles.subtitle}>{t("Texts.MyProfiles.SubTitle")}</Text>
          <TouchableOpacity
            onPress={handleCreateNewProfiles}
            style={styles.center}
            activeOpacity={0.95}
          >
            <LinearGradient
              colors={appColor.gradientBtnColors}
              style={styles.createBtn}
            >
              <Text1
                fontSize={"16"}
                fontWeight={"semibold"}
                px={"2"}
                color={appColor.white}
              >
                {t("Texts.MyProfiles.ButtonTitle")}
              </Text1>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      );
    }
  };

  const renderProfileCompleteModal = (item?: any) => {
    const hasPhoneNumber = item?.phone_number ? true : false;
    return (
      <Model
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

                <Text style={styles.title}>
                  {t("Texts.Home.CompleteProfile")}
                </Text>

                {item?.name_nn == null && (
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

                {(item?.email == null || item?.email == "") &&
                  !item?.Profile_Verification?.is_email_verified_ind && (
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
                        containerStyle={styles.textInput}
                        onVerifyPress={() => handleEmailVerify(item)}
                        isVerifyDisabled={isEmailVerifyDisabled}
                        isFocused={true}
                      />
                      {isEmailAvaialable && (
                        <Text style={styles.error}>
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
                              handleTextChange={(otp: any) => {
                                setemailOtpText(otp);
                                setemailOtpError(false);
                                setIsEmailIdAvaialable(false);
                              }}
                              reset={otpReset}
                              setReset={setotpReset}
                              otpValue={emailotpText}
                            />
                            {emailOtpError && (
                              <Text style={styles.emailError}>
                                {t("Texts.AdditionalDetails.InvalidOTP")}
                              </Text>
                            )}
                            <View style={styles.resend}>
                              <Text style={styles.receiveStyle}>
                                {t("Texts.AdditionalDetails.ReceivedCode")}
                              </Text>
                              <TouchableOpacity
                                onPress={() => callResendActionEmail(item)}
                              >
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
                                verifyProfileOTP("email", item);
                              }}
                            />
                          </View>
                        </View>
                      )}
                    </>
                  )}
                {hasPhoneNumber ||
                  (!item?.Profile_Verification?.is_phone_verified_ind && (
                    <>
                      <PhoneInputNomal
                        style={styles.phoneInput}
                        textStyle={styles.textStyle}
                        phoneNumber={phone}
                        onChange={handlePhoneChange}
                        errorMessage={phoneError && phoneError}
                        isVerified={phoneVerified}
                        placeholder={t("Texts.CreateProfile.PhoneNumber")}
                        containerStyle={styles.phonetTextInput}
                        keyboardType={"number-pad"}
                        maxLength={10}
                        onVerifyPress={() => handlePhoneVerify(item)}
                        isVerifyDisabled={isPhoneVerifyDisabled} // Pass the disabled state to the component
                        isFocused={true}
                      />
                      {isPhoneAvailable && (
                        <Text style={styles.error}>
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
                              handleTextChange={(otp: any) => {
                                setOtpText(otp);
                                setOtpError(false);
                                setIsPhoneAvailable(false);
                              }}
                              reset={phoneotpReset}
                              setReset={setphoneotpReset}
                              otpValue={otpText}
                            />
                            {OtpError && (
                              <Text style={styles.emailError}>
                                {t("Texts.AdditionalDetails.InvalidOTP")}
                              </Text>
                            )}
                            <View style={styles.resend}>
                              <Text style={styles.receiveStyle}>
                                {t("Texts.AdditionalDetails.ReceivedCode")}
                              </Text>
                              <TouchableOpacity
                                onPress={() => callResendActionPhone(item)}
                              >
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
                                verifyProfileOTP("phone", item);
                              }}
                            />
                          </View>
                        </View>
                      )}
                    </>
                  ))}

                {item?.profile_data
                  ?.filter((field: ProfileField) => field?.value === "")
                  ?.map((field: ProfileField) => (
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

                {item?.about == null &&
                  !item?.Profile_Verification?.is_corporate_ind && (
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
                      style={styles.aboutInput}
                      outlineStyle={{
                        ...styles.emailInputMargin,
                        height: normalize(75),
                      }}
                    />
                  )}

                {/* {item?.website == null &&
                !item?.Profile_Verification?.is_corporate_ind && (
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
                    style={styles.companyInput}
                    outlineStyle={styles.emailInputMargin}
                  />
                )} */}

                {item?.address == null &&
                  !item?.Profile_Verification?.is_corporate_ind && (
                    <TextInput
                      mode="outlined"
                      label={t("Texts.CreateBusiness.Address")}
                      value={address}
                      onChangeText={addressChangehandler}
                      maxLength={100}
                      placeholderTextColor={appColor.placeHolder}
                      outlineColor={appColor.placeHolder}
                      activeOutlineColor={appColor.primary_new}
                      style={styles.companyInput}
                      outlineStyle={styles.emailInputMargin}
                    />
                  )}

                {item?.city == null &&
                  !item?.Profile_Verification?.is_corporate_ind && (
                    <TextInput
                      mode="outlined"
                      label={t("Texts.CreateBusiness.City")}
                      value={city}
                      onChangeText={cityChangehandler}
                      maxLength={30}
                      placeholderTextColor={appColor.placeHolder}
                      outlineColor={appColor.placeHolder}
                      activeOutlineColor={appColor.primary_new}
                      style={styles.companyInput}
                      outlineStyle={styles.emailInputMargin}
                    />
                  )}

                {item?.postal_code == null &&
                  !item?.Profile_Verification?.is_corporate_ind && (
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
                      style={styles.companyInput}
                      outlineStyle={styles.emailInputMargin}
                    />
                  )}

                <View style={styles.spacer} />
                <Button
                  text={t("Texts.Home.Submit")}
                  style={styles.continueButtonMain}
                  loader={isButtonLoader}
                  onPress={() => onSubmit(item)}
                  disabled={btnDisabled}
                />
              </>
            </ScrollView>
          </View>
        </View>
      </Model>
    );
  };

  const renderPhoneSuccessPopup = () => (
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
  );

  const renderEmailSuccessPopup = () => (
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
  );
  return (
    <SafeAreaView style={styles.container}>
      <BaseView
        loader={false}
        title={t("Texts.MyProfiles.MyProfileLabel")}
        onBackButtonPress={handleBackButton}
      >
        <Scroll
          nestedScrollEnabled
          mb={"21"}
          showsVerticalScrollIndicator={false}
        >
          <FlatList
            onRefresh={onRefresh}
            refreshing={refreshing}
            data={profilesList}
            renderItem={({ item, index }: any) =>
              _renderProfilesLising(item, index)
            }
            keyExtractor={(item, index) => String(item?.profile_id)}
          />
          {renderBottomButtonView()}
          {renderProfileCompleteModal(selectedProfile)}
          {renderPhoneSuccessPopup()}
          {renderEmailSuccessPopup()}
        </Scroll>
        <Model
          transparent={true}
          visible={modalVisible}
          animationType="fade"
          onRequestClose={() => setModalVisible(false)}
        >
          <TouchableOpacity
            style={styles.modalContainer}
            onPress={() => setModalVisible(false)}
          >
            <FastImage
              source={{ uri: image }}
              style={styles.modalImage}
              resizeMode={
                imageType == "user"
                  ? FastImage.resizeMode.cover
                  : FastImage.resizeMode.contain
              }
            />
          </TouchableOpacity>
        </Model>
      </BaseView>
    </SafeAreaView>
  );
};

export default MyProfile;
