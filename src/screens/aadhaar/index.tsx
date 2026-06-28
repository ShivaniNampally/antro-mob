import React, { useEffect, useState } from "react";
import {
  View,
  SafeAreaView,
  BackHandler,
  Text,
  Modal,
  TouchableOpacity,
} from "react-native";
import { Toast } from "native-base";
import { TextInput } from "react-native-paper";
import { Dropdown } from "react-native-element-dropdown";
import {
  launchCamera,
  launchImageLibrary,
  CameraOptions,
} from "react-native-image-picker";

// Local imports
import { ActionSheet, Button } from "../../components";
import { styles } from "./styles";
import { useTranslation } from "react-i18next";
import { appColor } from "../../constants/colors";
import { Cross1, Lock, ServerDown, Shield } from "../../assets/svg";
import { apiService } from "../../api/apiservice";
import { Config as Configuration } from "../../api/config";
import { SCREEN_NAMES } from "../../constants";
import { Image } from "react-native-compressor";

const DROPDOWN_OPTIONS = [
  { key: "number", labelKey: "EnterAadhaarNumber", iconKey: "doc" },
  { key: "photos", labelKey: "UploadAadhaarPhotos", iconKey: "camera" },
];

const defaultRouteParams = {
  basicDetails: {
    authenticationEntity: "dummy-auth-entity-id",
    name: "Test User",
    email: "test.user@example.com",
  },
  comingFrom: "signup",
  match: "",
  aadhaar_number: "1234 5678 9012",
  serverDown: false,
  otpExceed: false,
  otpExceedMsg: "",
};

const Aadhaar = ({ navigation, route }: any) => {
  const {
    basicDetails,
    comingFrom,
    match,
    aadhaar_number,
    serverDown,
    otpExceed,
    otpExceedMsg,
  } = route?.params || defaultRouteParams;
  const { t } = useTranslation();

  const [loader, setLoader] = useState(false);
  const [aadhaarNumber, setAadhaarNumber] = useState("");
  const [formattedAadhaar, setFormattedAadhaar] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [btnDisabled, setBtnDisabled] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showServerErrorModal, setShowServerErrorModal] = useState(false);
  const [otpMaxAttemptsExceeded, setOtpMaxAttemptsExceeded] = useState(false);
  const [otpExceedMessage, setOtpExceedMessage] = useState(
    otpExceedMsg || "Too many requests"
  );

  const [selectedMethod, setSelectedMethod] = useState<"number" | "photos">(
    "number"
  );
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  // photo uploads (placeholders)
  const [frontPhoto, setFrontPhoto] = useState<any>(null);
  const [backPhoto, setBackPhoto] = useState<any>(null);
  // Add to your useState declarations
  const [showImageOptions, setShowImageOptions] = useState(false);
  const [imageSide, setImageSide] = useState<"front" | "back" | null>(null);
  // optionally keep a temporary preview (if you want crop/compress before assign)
  const [tempImage, setTempImage] = useState<any>(null);

  useEffect(() => {
    const backAction = () => true;
    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      backAction
    );
    return () => backHandler.remove();
  }, []);

  useEffect(() => {
    if (/^\d{12}$/.test(aadhaarNumber)) {
      setBtnDisabled(false);
    } else {
      setBtnDisabled(true);
    }
  }, [aadhaarNumber]);

  useEffect(() => {
    if (match === "Match") setShowModal(true);
  }, [match]);

  useEffect(() => {
    if (serverDown) setShowServerErrorModal(true);
    if (otpExceed) setOtpMaxAttemptsExceeded(true);
  }, [serverDown, otpExceed]);

  const btnContinueHandler = async () => {
    setLoader(true);
    await apiService
      .post({
        endPoint: `${Configuration.BaseURL}${Configuration.EndPoints.GenerateAadhaarOtp}`,
        withCredentials: false,
        payload: {
          aadhaar_number: aadhaarNumber,
          authentication_entity_id: basicDetails?.authenticationEntity,
        },
      })
      .then((response) => {
        if (response?.status == 200) {
          setLoader(false);
          setErrorMessage("");
          navigation.navigate(SCREEN_NAMES.verifyAadhaar, {
            basicDetails,
            comingFrom,
            match,
            aadhaar_number,
            aadhaar: aadhaarNumber,
          });
        }
      })
      .catch((error) => {
        setLoader(false);
        if (error?.response?.status == 401 || error?.response?.status == 400) {
          setErrorMessage(error?.response?.data?.message);
        } else if (error?.response?.status == 503) {
          setShowServerErrorModal(true);
        } else if (error?.response?.status == 429) {
          setOtpMaxAttemptsExceeded(true);
          setOtpExceedMessage(error?.response?.data?.message);
        } else {
          Toast.show({ description: t("Texts.Common.ErrorMessage") });
        }
      });
  };

  const verifyPhotosHandler = async () => {
    if (!frontPhoto || !backPhoto) {
      setErrorMessage(
        t("Texts.Aadhaar.UploadPhotosError") || "Please upload both photos"
      );
      return;
    }
    setLoader(true);
    try {
      // wire upload/verify API here
      setLoader(false);
      // navigation.navigate(SCREEN_NAMES.verifyAadhaarPhotos, {
      //   basicDetails,
      //   frontPhoto,
      //   backPhoto,
      // });
    } catch (err) {
      setLoader(false);
      Toast.show({ description: t("Texts.Common.ErrorMessage") });
    }
  };

  const renderLabels = () => (
    <>
      <Text style={styles.aadhaarTitle}>{t("Texts.Aadhaar.Title")}</Text>
      <Text style={styles.aadhaarSecondaryLabel}>
        {selectedMethod === "photos"
          ? t("Texts.Aadhaar.SubtitlePhotos")
          : t("Texts.Aadhaar.Subtitle")}
      </Text>
    </>
  );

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

  const formatAadhaar = (value: any) => {
    let formattedValue = value.replace(/\D/g, "");
    if (formattedValue?.length <= 4) return formattedValue;
    if (formattedValue?.length <= 8)
      return `${formattedValue.slice(0, 4)} ${formattedValue.slice(4)}`;
    return `${formattedValue.slice(0, 4)} ${formattedValue.slice(
      4,
      8
    )} ${formattedValue.slice(8, 12)}`;
  };

  const handleAadhaarChange = (text: any) => {
    const rawValue = text.replace(/\D/g, "");
    setAadhaarNumber(rawValue);
    setFormattedAadhaar(formatAadhaar(text));
    setErrorMessage("");
  };

  const getIconFor = (key: string) => {
    if (key === "photos") return { emoji: "📷", bg: "#fdebe6" }; // peach background
    return { emoji: "📄", bg: "#e6f7ff" }; // light blue background for doc
  };

  const renderInput = () => (
    <View style={styles.marginTop}>
      <TextInput
        mode="outlined"
        value={formattedAadhaar}
        onChangeText={handleAadhaarChange}
        keyboardType="number-pad"
        maxLength={14}
        placeholder={t("Texts.Aadhaar.AadhaarPlaceholder")}
        placeholderTextColor={appColor.placeHolder}
        outlineColor={appColor.placeHolder}
        activeOutlineColor={errorMessage ? appColor.red : appColor.primary_new}
        outlineStyle={styles.aadhaarInputMargin}
        style={styles.aadhaarInput}
      />
      {errorMessage ? (
        <Text style={styles.errorMessage}>{errorMessage}</Text>
      ) : null}
    </View>
  );

  const renderDropdown = () => {
    const iconForSelected = getIconFor(selectedMethod); // { emoji, bg }
    return (
      <View style={styles.dropdownWrapper}>
        <Dropdown
          style={[styles.dropdown, isDropdownOpen && styles.dropdownOpen]}
          data={DROPDOWN_OPTIONS}
          labelField="labelKey"
          valueField="key"
          value={selectedMethod}
          onChange={(item: any) => {
            setSelectedMethod(item.key);
            setErrorMessage("");
            setIsDropdownOpen(false);
          }}
          onFocus={() => setIsDropdownOpen(true)}
          onBlur={() => setIsDropdownOpen(false)}
          renderLeftIcon={() => (
            <View style={styles.leftIconWithText}>
              <View style={[styles.dropdownIconCircle]}>
                <Text style={styles.dropdownIconText}>
                  {selectedMethod === "photos" ? "📷" : "📄"}
                </Text>
              </View>

              <Text style={styles.leftIconLabel}>
                {t(
                  `Texts.Aadhaar.${
                    DROPDOWN_OPTIONS.find((d) => d.key === selectedMethod)
                      ?.labelKey
                  }`
                )}
              </Text>
            </View>
          )}
          // DO NOT override renderRightIcon -> keep default chevron provided by the Dropdown library
          renderRightIcon={undefined}
          renderItem={(item: any) => (
            <View style={styles.dropdownItem}>
              <View style={styles.dropdownItemLeft}>
                <View style={[styles.dropdownIconCircle]}>
                  <Text style={styles.dropdownIconText}>
                    {item.key === "photos" ? "📷" : "📄"}
                  </Text>
                </View>

                <Text style={styles.itemTextStyle}>
                  {t(
                    `Texts.Aadhaar.${item.labelKey}`,
                    item.labelKey === "EnterAadhaarNumber"
                      ? "Enter Aadhaar Number"
                      : "Upload Aadhaar Photos"
                  )}
                </Text>
              </View>

              {selectedMethod === item.key ? (
                <Text style={styles.checkMark}>✔</Text>
              ) : null}
            </View>
          )}
          selectedTextStyle={styles.selectedText}
          containerStyle={styles.dropdownContainer}
          placeholder={t(
            `Texts.Aadhaar.${
              DROPDOWN_OPTIONS.find((d) => d.key === selectedMethod)?.labelKey
            }`
          )}
        />

        {/* {isDropdownOpen && ( */}
        <View style={styles.dropdownBottomIconWrap}>
          <View
            style={[
              styles.dropdownBottomIconCircle,
              { backgroundColor: iconForSelected.bg },
            ]}
          >
            <Text style={styles.dropdownBottomIconText}>
              {iconForSelected.emoji}
            </Text>
          </View>
        </View>
        {/* )} */}
      </View>
    );
  };

  const renderPhotosUpload = () => (
    <View style={styles.photosContainer}>
      <Text style={styles.uploadLabel}>{t("Texts.Aadhaar.FrontSide")}</Text>
      <TouchableOpacity
        style={styles.uploadDashedBox}
        onPress={() => {
          setImageSide("front");
          setShowImageOptions(true);
        }}
      >
        <Text style={styles.uploadBoxText}>
          {frontPhoto
            ? t("Texts.Aadhaar.ChangeFront")
            : t("Texts.Aadhaar.TapToUploadFront")}
        </Text>
      </TouchableOpacity>

      <Text style={styles.uploadLabel}>{t("Texts.Aadhaar.BackSide")}</Text>
      <TouchableOpacity
        style={styles.uploadDashedBox}
        onPress={() => {
          setImageSide("back");
          setShowImageOptions(true);
        }}
      >
        <Text style={styles.uploadBoxText}>
          {backPhoto
            ? t("Texts.Aadhaar.ChangeBack")
            : t("Texts.Aadhaar.TapToUploadBack")}
        </Text>
      </TouchableOpacity>

      {errorMessage ? (
        <Text style={styles.errorMessage}>{errorMessage}</Text>
      ) : null}

      <View style={styles.verifyButtonWrapper}>
        <Button
          text={t("Texts.Aadhaar.VerifyPhotos")}
          onPress={verifyPhotosHandler}
          style={styles.aadhaarInput}
          loader={loader}
          textStyle={styles.aadhaarSignupLabel}
        />
      </View>
    </View>
  );
  const renderImageOptions = () => (
    <ActionSheet
      isOpen={showImageOptions}
      onClose={() => setShowImageOptions(false)}
    >
      <View style={styles.bottomSheetMainView}>
        <View style={[styles.bottomSheetRow, { justifyContent: "flex-end" }]}>
          <TouchableOpacity onPress={() => setShowImageOptions(false)}>
            <Text style={styles.bottomSheetText}>✕</Text>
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

        <View
          style={{
            height: 1,
            backgroundColor: appColor.primary_light,
            width: "90%",
            alignSelf: "center",
          }}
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

        {/* Optional: show Remove option only if the selected side already has an image */}
        {((imageSide === "front" && frontPhoto) ||
          (imageSide === "back" && backPhoto)) && (
          <>
            <View
              style={{
                height: 1,
                backgroundColor: appColor.primary_light,
                width: "90%",
                alignSelf: "center",
              }}
            />
            <TouchableOpacity
              style={styles.bottomSheetRow}
              onPress={() => {
                setShowImageOptions(false);
                if (imageSide === "front") setFrontPhoto(null);
                if (imageSide === "back") setBackPhoto(null);
              }}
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
  const showCamera = () => {
    const options: CameraOptions = {
      mediaType: "photo",
      cameraType: "back",
      quality: 1,
    };

    launchCamera(options)
      .then(async (response: any) => {
        if (!response?.assets || response?.assets?.length === 0) return;
        const details = response.assets[0];

        let uriToUse = details.uri;
        // if you have a compressor utility, keep it:
        if (
          details?.fileSize > 5 * 1024 * 1024 &&
          typeof Image?.compress === "function"
        ) {
          const compressed = await Image.compress(details.uri);
          uriToUse = compressed;
        }

        const imageObj = {
          uri: uriToUse,
          fileName: details?.fileName,
          type: details?.type,
        };

        if (imageSide === "front") setFrontPhoto(imageObj);
        else if (imageSide === "back") setBackPhoto(imageObj);

        setTempImage(null);
        setImageSide(null);
      })
      .catch(() => {
        setTempImage(null);
        setImageSide(null);
      });
  };

  const uploadFromGallery = () => {
    const options: CameraOptions = {
      mediaType: "photo",
      quality: 1,
    };

    launchImageLibrary(options)
      .then(async (response: any) => {
        if (response.didCancel) return;
        if (response?.assets && response.assets.length > 0) {
          const details = response.assets[0];

          let uriToUse = details.uri;
          if (
            details?.fileSize > 5 * 1024 * 1024 &&
            typeof Image?.compress === "function"
          ) {
            const compressed = await Image.compress(details.uri);
            uriToUse = compressed;
          }

          const imageObj = {
            uri: uriToUse,
            fileName: details?.fileName,
            type: details?.type,
          };

          if (imageSide === "front") setFrontPhoto(imageObj);
          else if (imageSide === "back") setBackPhoto(imageObj);

          setTempImage(null);
          setImageSide(null);
        }
      })
      .catch(() => {
        setTempImage(null);
        setImageSide(null);
      });
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.flex}>
        {renderLabels()}

        {renderDropdown()}

        {selectedMethod === "number" ? (
          <>
            {renderInput()}
            <View style={styles.aadhaarInputTop}>
              <Button
                text={t("Texts.CreateProfile.Continue")}
                disabled={btnDisabled}
                onPress={btnContinueHandler}
                textStyle={styles.aadhaarSignupLabel}
                style={styles.aadhaarInput}
                loader={loader}
              />
            </View>
          </>
        ) : (
          renderPhotosUpload()
        )}
      </View>

      {renderBottomParagraph()}

      {/* Modals unchanged */}
      <Modal
        visible={showModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <TouchableOpacity
              style={styles.closeIcon}
              onPress={() => setShowModal(false)}
            >
              <Cross1 />
            </TouchableOpacity>
            <Shield style={styles.logo} />
            <Text style={styles.title}>{t("Texts.Aadhaar.Heading")}</Text>
            <Text style={styles.subTitle}>
              {t("Texts.Aadhaar.AlreadyRegistered")}
              {aadhaar_number}
              {"."}
              {t("Texts.Aadhaar.SubTitle2")}
            </Text>
            <View style={styles.row}>
              <Button
                text={t("Texts.Aadhaar.Proceed")}
                onPress={() => setShowModal(false)}
                style={styles.button}
              />
            </View>
          </View>
        </View>
      </Modal>

      <Modal
        transparent
        animationType="slide"
        visible={showServerErrorModal}
        onRequestClose={() => setShowServerErrorModal(false)}
      >
        <View style={styles.modalContainer2}>
          <View style={styles.modalContent}>
            <ServerDown />
            <Text style={styles.modalTitle}>
              {t("Texts.Aadhaar.AadhaarServerDown")}
            </Text>
            <Text style={styles.modalSubTitle}>
              {t("Texts.Aadhaar.AadhaarServerDownDescription")}
            </Text>
            <Button
              text={t("Texts.Offline.Retry")}
              onPress={() => setShowServerErrorModal(false)}
            />
          </View>
        </View>
      </Modal>

      <Modal
        transparent
        animationType="slide"
        visible={otpMaxAttemptsExceeded}
        onRequestClose={() => setOtpMaxAttemptsExceeded(false)}
      >
        <View style={styles.modalContainer2}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>{otpExceedMessage}</Text>
            <Button
              text={t("Texts.Offline.Retry")}
              onPress={() => setOtpMaxAttemptsExceeded(false)}
            />
          </View>
        </View>
      </Modal>
      {renderImageOptions()}
    </SafeAreaView>
  );
};

export default Aadhaar;
