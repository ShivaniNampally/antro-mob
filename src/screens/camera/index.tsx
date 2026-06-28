import React, { useEffect, useRef, useState } from "react";
import * as FaceDetector from "expo-face-detector";
import { useFocusEffect, useIsFocused } from "@react-navigation/native";
import { AutoFocus, Camera, CameraType } from "expo-camera/legacy";
import {
  BackHandler,
  SafeAreaView,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
  Modal as Modal1,
  Platform,
  InteractionManager,
} from "react-native";
import { Toast } from "native-base";
import { AnimatedCircularProgress } from "react-native-circular-progress";
import MaskedView from "@react-native-masked-view/masked-view";
import axios from "axios";
import { useDispatch, useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import Geolocation from "@react-native-community/geolocation";
import { Image } from "react-native-compressor";
import RNFS from "react-native-fs";
import FastImage from "react-native-fast-image";
import { launchFaceLogin } from "../../native/FaceLogin";

import { styles } from "./styles";
import { Button, Loader } from "../../components";
import { Config as Configuration } from "../../api/config";
import { selectIsLoggedIn } from "../../redux/reducers/login";
import { setCurrentIndex } from "../../redux/reducers/authentication";
import { SCREEN_NAMES } from "../../constants";
import Modal from "../../components/modal";
import { apiService } from "../../api/apiservice";
import { appColor } from "../../constants/colors";
import { WINDOW_WIDTH } from "../../utils/normalize";
import { Cross1, ErrorIcon, WarnShield } from "../../assets/svg";
import { cameraUploadErrorReasons } from "../../constants/constants";
import { CameraScreenProps } from "./ICameraInterface";
import LoadingModal from "./components/autoScrollText";
import navigationService from "../../navigation/navigationService";

const CameraScreen: React.FC<CameraScreenProps> = ({ navigation, route }) => {
  const dispatch = useDispatch();
  const { t } = useTranslation();
  const {
    basicDetails,
    isDynamic,
    identificationDetails,
    comingFrom,
    id,
    corp_login,
    selfieUri, // URI from native camera activity
  } = route?.params || {};
  const cameraRef = useRef<Camera>(null);
  const isFocused = useIsFocused();

  const [userIdentity, setUserIdentity] = useState<any>(null);
  const [cameraPermission, setCameraPermission] = useState<boolean | null>(
    null
  );
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isImageCaptured, setIsImageCaptured] = useState(false);
  const [isProcessingImage, setIsProcessingImage] = useState(false);
  const [currentLocation, setCurrentLocation] = useState({
    latitude: "",
    longitude: "",
  });
  const [isMisMatchModal, setIsMisMatchModal] = useState(false);
  const [isFaceDetected, setIsFaceDetected] = useState(false);
  const [capturedPhotoUri, setCapturedPhotoUri] = useState<any>();
  const [isFromNativeCamera, setIsFromNativeCamera] = useState(false);
  const [localSelfieUri, setLocalSelfieUri] = useState<string | null>(
    selfieUri || null
  );
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [processingStarted, setProcessingStarted] = useState(false);

  const detectionState = useSelector(
    (state: { authentication: any }) => state.authentication
  );
  const isLoggedIn = useSelector(selectIsLoggedIn);

  // Helper function to handle content URI for FormData
  const prepareImageForUpload = async (uri: string) => {
    // If it's a content URI from native camera, copy it to a temp file
    if (uri.startsWith("content://")) {
      console.log("🔥 Content URI detected, copying to temp file:", uri);
      try {
        // Copy the content URI to a temporary file
        const tempFileName = `temp_selfie_${Date.now()}.jpg`;
        const tempUri = `${RNFS.CachesDirectoryPath}/${tempFileName}`;

        await RNFS.copyFile(uri, tempUri);
        console.log("🔥 Content URI copied to temp file:", tempUri);

        // Return file:// URI for better compatibility
        return {
          uri: `file://${tempUri}`,
          name: "selfie.jpg",
          type: "image/jpeg",
        };
      } catch (error) {
        console.log("🔥 Failed to copy content URI, using original:", error);
        // Fallback to original URI
        return {
          uri: uri,
          name: "selfie.jpg",
          type: "image/jpeg",
        };
      }
    } else {
      // Regular file URI
      return {
        uri: uri,
        name: "photo.jpg",
        type: "image/jpg",
      };
    }
  };
  useEffect(() => {
    if (isFocused && !isTransitioning) {
      // If we now have a selfie URI either from params or local state
      const sourceUri = localSelfieUri;
      if (sourceUri && comingFrom === "cameraNative" && !processingStarted) {
        console.log(
          "🎯 Native camera integration - selfieUri received:",
          sourceUri
        );
        console.log("🎯 basicDetails:", basicDetails);
        console.log("🎯 isDynamic:", isDynamic);
        console.log("🎯 identificationDetails:", identificationDetails);

        setIsTransitioning(true);
        setProcessingStarted(true);
        setTimeout(() => {
          setIsLoading(true);
          setIsFromNativeCamera(true);
          setCapturedPhotoUri(sourceUri);
          setIsImageCaptured(true);
          getGeolocation().then((position) => {
            let locationData = { latitude: "0.0", longitude: "0.0" };
            if (position && (position as any).coords) {
              locationData = {
                latitude: JSON.stringify((position as any).coords.latitude),
                longitude: JSON.stringify((position as any).coords.longitude),
              };
            }

            setTimeout(() => {
              if (sourceUri && !isTransitioning) {
                uploadCapturedImage(sourceUri, locationData);
              }
              setIsTransitioning(false);
            }, 300);
          });
        }, 100);
      } else if (!sourceUri && comingFrom !== "cameraNative") {
        fetchLocationAndStartCamera();
      }
    }
  }, [isFocused, localSelfieUri, isTransitioning, processingStarted]);

  const fetchLocationAndStartCamera = async () => {
    await startCamera();
    await getGeolocation();
  };

  useEffect(() => {
    // Trigger the API call when the screen loads
    if (!isLoggedIn && !isFromNativeCamera && !localSelfieUri) {
      checkVerificationStatus();
    }
  }, [isFromNativeCamera, localSelfieUri]); // Prevent API calls when processing native camera

  useFocusEffect(
    React.useCallback(() => {
      // Don't check status if we're processing native camera result
      if (!isFromNativeCamera && !localSelfieUri) {
        checkVerificationStatus();
      }
    }, [isFromNativeCamera, localSelfieUri])
  );
  const startCamera = async () => {
    const { status } = await Camera.requestCameraPermissionsAsync();
    if (status == "granted") {
      setCameraPermission(true);
    } else {
      startCamera();
      setCameraPermission(false);
    }
  };

  useEffect(() => {
    if (isDynamic) {
      setUserIdentity(identificationDetails);
    }
    dispatch(setCurrentIndex(0));
  }, []);
  useEffect(() => {
    const backAction = () => {
      if (comingFrom === "corporate") {
        navigation.goBack();
      } else if (comingFrom === "registration") {
        navigation.navigate(SCREEN_NAMES.login);
      } else if (comingFrom === "normalLogin") {
        navigation.goBack();
      }
      return true;
    };
    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      backAction
    );
    return () => backHandler.remove();
  }, [comingFrom, navigation]);

  const getGeolocation = async () => {
    return new Promise((resolve, reject) => {
      Geolocation.getCurrentPosition(
        (position) => {
          const currentLongitude = JSON.stringify(position.coords.longitude);
          const currentLatitude = JSON.stringify(position.coords.latitude);
          console.log("🎯 Geolocation obtained:", {
            latitude: currentLatitude,
            longitude: currentLongitude,
          });
          setCurrentLocation({
            latitude: currentLatitude,
            longitude: currentLongitude,
          });
          resolve(position);
        },
        (error) => {
          console.log("🔥 Geolocation error:", error);
          // Use default location if GPS fails - some backends accept 0,0
          setCurrentLocation({
            latitude: "0.0",
            longitude: "0.0",
          });
          resolve(null);
        },
        {
          enableHighAccuracy: false, // Use less accurate but faster location
          timeout: 5000, // Reduce timeout to 5 seconds
          maximumAge: 300000, // Accept 5-minute old location
        }
      );
    });
  };

  const onFacesDetected = ({ faces }: any) => {
    setIsFaceDetected(faces?.length > 0);
  };

  const performCameraAction = async () => {
    if (!isFaceDetected) {
      Toast.show({
        description:
          t("Texts.Camera.FaceNotCentered") ||
          "No face detected. Please align your face properly.",
        duration: 2000,
      });
      return;
    }

    try {
      const localImg = await cameraRef?.current?.takePictureAsync({
        quality: 1,
      });
      if (localImg?.uri) setCapturedPhotoUri(localImg?.uri);
    } catch (error) {
      Toast.show({
        description: t("Texts.Common.ErrorMessage") || "Error capturing image",
      });
    } finally {
      setIsImageCaptured(true);
      setIsProcessingImage(false);
    }
  };

  const handleRetake = () => {
    setCapturedPhotoUri(null);
    setIsImageCaptured(false);
    cameraRef?.current?.resumePreview();
  };

  const resubmitActions = () => {
    if (comingFrom == "corporate") {
      InteractionManager.runAfterInteractions(() => {
        navigation.navigate(SCREEN_NAMES.login, {
          // isFrom: "deeplink",
          link: route?.params?.link,
          data: basicDetails,
        });
        cameraRef?.current?.resumePreview();
        setUserIdentity(null);
        setShowErrorModal(false);
      });
    } else if (comingFrom == "registration") {
      InteractionManager.runAfterInteractions(() => {
        cameraRef?.current?.resumePreview();
        setUserIdentity(null);
        setShowErrorModal(false);
        navigation.navigate(SCREEN_NAMES.login);
      });
    } else if (comingFrom == "normalLogin") {
      InteractionManager.runAfterInteractions(() => {
        navigation.navigate(SCREEN_NAMES.login, {
          isFrom: "normal",
          link: route?.params?.link,
          data: basicDetails,
        });
        cameraRef?.current?.resumePreview();
        setUserIdentity(null);
        setShowErrorModal(false);
      });
    } else if (comingFrom == "cameraNative") {
      InteractionManager.runAfterInteractions(() => {
        navigation.replace(SCREEN_NAMES.login);
        setTimeout(() => {
          setShowErrorModal(false);
        }, 3000);
      });
    }
  };

  const uploadCapturedImage = async (
    photo: any,
    passedLocation?: { latitude: string; longitude: string }
  ) => {
    console.log("🔥 uploadCapturedImage called with:", photo);
    console.log("🔥 passedLocation:", passedLocation);
    console.log("🔥 corp_login:", corp_login);
    console.log("🔥 isDynamic:", isDynamic);
    console.log("🔥 basicDetails:", basicDetails);
    console.log("🔥 identificationDetails:", identificationDetails);
    console.log("🔥 currentLocation:", currentLocation);

    setIsLoading(true);
    if (corp_login) {
      const formData = new FormData();
      formData.append("authentication_entity_id", id);
      const imageData = await prepareImageForUpload(photo);
      console.log("🔥 Corporate upload - Image data:", imageData);
      formData.append("image_file", imageData);
      await axios({
        url: `${Configuration.BaseURL}${Configuration.EndPoints.CorpCapture}`,
        method: "POST",
        data: formData,
        headers: {
          Accept: "application/json",
          "Content-Type": "multipart/form-data",
          "cache-control": "no-cache",
        },
        transformRequest: (data, headers) => {
          return formData;
        },
      })
        .then((response: any) => {
          if (response?.status == 201) {
            checkVerificationStatus();
          } else {
            setShowErrorModal(true);
            setIsLoading(false);
          }
        })
        .catch((error: any) => {
          setShowErrorModal(true);
          setIsLoading(false);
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
              description: JSON.stringify(error?.response?.data?.message),
            });
          }
        });
    } else {
      const authEntityId = isDynamic
        ? identificationDetails?.id
        : basicDetails?.authenticationEntity;

      console.log("🔥 Using non-corporate upload path");
      console.log("🔥 authEntityId:", authEntityId);
      console.log("🔥 photo URI:", photo);
      console.log("🔥 currentLocation:", currentLocation);

      const formData = new FormData();
      formData.append("authentication_entity_id", authEntityId);
      const imageData = await prepareImageForUpload(photo);
      console.log("🔥 Non-corporate upload - Image data:", imageData);
      formData.append("image_file", imageData);
      // Use passed location data or fallback to current state
      const location = passedLocation || {
        latitude: currentLocation?.latitude || "0.0",
        longitude: currentLocation?.longitude || "0.0",
      };
      formData.append("location", JSON.stringify(location));

      console.log("🔥 FormData prepared:", {
        authentication_entity_id: authEntityId,
        image_file_uri: photo,
        location: location,
      });

      await axios({
        url: `${Configuration.BaseURL}${Configuration.EndPoints.SmartFindUser}`,
        method: "POST",
        data: formData,
        headers: {
          Accept: "application/json",
          "Content-Type": "multipart/form-data",
          "cache-control": "no-cache",
        },
        transformRequest: (data, headers) => {
          return formData;
        },
      })
        .then((response: any) => {
          console.log("🔥 API Response:", response?.status, response?.data);
          if (response?.status == 201) {
            console.log("🔥 Success! Starting verification status check");
            checkVerificationStatus();
          } else {
            console.log("🔥 API Error - unexpected status:", response?.status);
            setShowErrorModal(true);
            setIsLoading(false);
          }
        })
        .catch((error: any) => {
          console.log(
            "🔥 API Error caught:",
            error?.response?.status,
            error?.response?.data
          );
          console.log("🔥 Full error:", error);
          setShowErrorModal(true);
          setIsLoading(false);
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
    }
  };
  const checkVerificationStatus = async () => {
    let endpoint = "";
    if (corp_login)
      endpoint = `${Configuration.EndPoints.CheckAuthenticationStatus}${id}/`;
    else
      endpoint = `${Configuration.EndPoints.CheckAuthenticationStatus}${basicDetails?.authenticationEntity}/`;
    await apiService
      .get({
        endPoint: `${Configuration.BaseURL}${endpoint}`,
        withCredentials: false,
      })
      .then((response) => {
        if (response?.status == 200) {
          if (response?.data?.data?.status == "Complete") {
            navigation.navigate(SCREEN_NAMES.aadhaar, {
              basicDetails: basicDetails,
              comingFrom: "camera",
              match: response?.data?.data?.verified,
              aadhaar_number: response?.data?.data?.aadhaar_number,
            });
            setTimeout(() => {
              setIsLoading(false); // or any other state
            }, 2000);
          } else if (response?.data?.data?.status == "Failed") {
            if (response?.data?.data?.verified == "Mismatch") {
              setIsLoading(false);
              setIsMisMatchModal(true);
            } else {
              setIsLoading(false);
              setShowErrorModal(true);
            }
          } else if (response?.data?.data?.status == "Pending") {
            setTimeout(() => {
              checkVerificationStatus();
            }, 5000);
          }
        } else {
          setShowErrorModal(true);
        }
      })
      .catch((error) => {
        setIsLoading(false);
        setShowErrorModal(true);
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
   * UI method implementations
   */
  const renderSubmitErrorModal = () => (
    <Modal
      isModalVisible={showErrorModal}
      child={
        <ScrollView style={styles.modalChild}>
          <ErrorIcon style={styles.errorIcon} />
          <View style={styles.modalSubview}>
            <Text style={styles.modalTitle}>
              {t("Texts.Camera.ErrorReasons")}
            </Text>
          </View>
          <View style={styles.modalItemWrapper}>
            {cameraUploadErrorReasons.map((item: any) => (
              <Text style={styles.modalItems} key={String(item)}>
                {"\u2B24" + "  " + item}
              </Text>
            ))}
          </View>
          <TouchableOpacity
            onPress={resubmitActions}
            style={styles.resubmitBtn}
          >
            <Text style={styles.submitBtn}>{t("Texts.Camera.ReSumbit")}</Text>
          </TouchableOpacity>
        </ScrollView>
      }
    />
  );
  console.log(cameraPermission, isFocused, "is fpcujstsgs");
  const renderMisMatchErrorModal = () => (
    <Modal1
      visible={isMisMatchModal}
      transparent={true}
      animationType="fade"
      onRequestClose={() => setIsMisMatchModal(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          <TouchableOpacity
            style={styles.closeIcon}
            onPress={() => setIsMisMatchModal(false)}
          >
            <Cross1 />
          </TouchableOpacity>
          <WarnShield style={styles.logo} />
          <Text style={styles.title}>{t("Texts.Camera.Unauthorized")}</Text>
          <Text style={styles.subTitle}>
            {t("Texts.Camera.FaceVerificationFailed")}
          </Text>
          <TouchableOpacity
            style={styles.tryButton}
            onPress={() => navigation.navigate(SCREEN_NAMES.login)}
          >
            <Text style={styles.tryAgainText}>
              {t("Texts.Camera.TryAgain")}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal1>
  );

  const renderLabels = () => (
    <View style={styles.labelView}>
      {/* <Text style={styles.txtTitle}>{t("Texts.Camera.Verify")}</Text>
      <Text style={styles.subtitle}>{t("Texts.Camera.PositionFace")}</Text> */}
    </View>
  );

  const renderCameraView = () => (
    <MaskedView
      style={styles.maskElement}
      maskElement={<View style={styles.mask} />}
    >
      {cameraPermission && isFocused ? (
        <Camera
          ref={cameraRef}
          type={CameraType.front}
          onFacesDetected={onFacesDetected}
          faceDetectorSettings={{
            mode: FaceDetector.FaceDetectorMode.fast,
            detectLandmarks: FaceDetector.FaceDetectorLandmarks.all,
            runClassifications: FaceDetector.FaceDetectorClassifications.all,
            minDetectionInterval: 500,
            tracking: false,
          }}
          ratio="1:1"
          focusDepth={0.5}
          useCamera2Api={Platform.OS === "android"}
          // onCameraReady={() => {
          //   cameraRef?.current
          //     ?.getAvailablePictureSizesAsync("4:3")
          //     .then(console.log);
          // }}
        >
          <AnimatedCircularProgress
            style={styles.circularProgress}
            size={WINDOW_WIDTH - 42}
            width={3}
            backgroundWidth={5}
            fill={detectionState.progressFill}
            tintColor="#3485FF"
            backgroundColor={appColor.primary_light}
          />
        </Camera>
      ) : (
        <Text>Waiting for camera permission</Text>
      )}
    </MaskedView>
  );

  const renderCapturedImagePreview = () => (
    <View style={styles.previewWrapper}>
      <FastImage
        source={{ uri: capturedPhotoUri }}
        style={styles.capturedImage}
        resizeMode="cover"
      />
      <View style={styles.buttonRow}>
        <Button
          text={t("Texts.Camera.Retake")}
          style={styles.retakeButton}
          onPress={handleRetake}
        />
        <Button
          text={t("Texts.Home.Submit")}
          style={styles.submitButton}
          onPress={() => uploadCapturedImage(capturedPhotoUri, currentLocation)}
        />
      </View>
    </View>
  );

  useEffect(() => {
    if (
      comingFrom === "cameraNative" &&
      !localSelfieUri &&
      !isFromNativeCamera &&
      !processingStarted
    ) {
      setIsTransitioning(true);
      setTimeout(async () => {
        try {
          const result = await launchFaceLogin();
          if (result?.success && result.selfieUri) {
            setLocalSelfieUri(result.selfieUri);
          } else {
            setTimeout(() => {
              navigationService.reset(SCREEN_NAMES.login);
            }, 200);
          }
        } catch (e) {
          setTimeout(() => {
            navigationService.reset(SCREEN_NAMES.login);
          }, 200);
        } finally {
          setIsTransitioning(false);
        }
      }, 300);
    }
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      {isLoading || isTransitioning ? (
        <LoadingModal isLoading={isLoading || isTransitioning} />
      ) : isFromNativeCamera ? (
        // Show camera preview with loading state when processing native camera result
        <View style={styles.view}>
          {renderLabels()}
          {/* {renderCameraView()} */}
          {/* <View style={styles.nativeProcessingIndicator}>
            <Text style={styles.processingText}>
              {t("Texts.Camera.ProcessingVerification") ||
                "Processing verification..."}
            </Text>
          </View> */}
        </View>
      ) : cameraPermission && cameraPermission !== null ? (
        <View style={styles.view}>
          {!capturedPhotoUri ? (
            <>
              {renderLabels()}
              {renderCameraView()}
              <Button
                text={t("Texts.Camera.Capture")}
                onPress={performCameraAction}
                disabled={isProcessingImage}
                style={styles.captureButton}
              />
            </>
          ) : (
            renderCapturedImagePreview()
          )}
        </View>
      ) : (
        <View style={styles.information}>
          {/* <Text style={styles.modalItems}>
            {t("Texts.Camera.PermissionLabel")}
          </Text> */}
        </View>
      )}
      {renderSubmitErrorModal()}
      {renderMisMatchErrorModal()}
    </SafeAreaView>
  );
};

export default CameraScreen;
