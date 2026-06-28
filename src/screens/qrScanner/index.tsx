import React, { useEffect, useState, useRef } from "react";
import {
  View,
  Alert,
  SafeAreaView,
  TouchableOpacity,
  Text,
  Animated,
  BackHandler,
  Platform,
} from "react-native";
import { useIsFocused } from "@react-navigation/native";
import { Toast } from "native-base";
//local imports
import Header from "../../components/header";
import { Loader } from "../../components";
import { SCREEN_NAMES } from "../../constants";
import styles from "./styles";
import { Config } from "../../api/config";
import { apiService } from "../../api/apiservice";
import { FlashOffIcon, FlashOnIcon, ScannerAnimation } from "../../assets/svg";
import { handleTokenExpiry } from "../../utils/functions";
import FastImage from "react-native-fast-image";
import { Camera, CameraType } from "expo-camera/legacy";
import { useTranslation } from "react-i18next";

const QRScannerScreen = ({ navigation, route }: any) => {
  const { t } = useTranslation();
  const [zoom, setZoom] = useState(0);
  const ref = useRef(null);
  const isFocused = useIsFocused();
  const [cameraPermission, setCameraPermission] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [setScanned, setSetScanned] = useState(false);
  const [isFlashOn, setIsFlashOn] = useState(false);
  const animatedValue = useRef(new Animated.Value(0)).current;

  const translateY = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [-330, -30],
  });

  useEffect(() => {
    const backAction = () => {
      navigation.navigate(SCREEN_NAMES.home);
      return true;
    };
    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      backAction
    );
    return () => backHandler.remove();
  }, []);

  useEffect(() => {
    if (isFocused) {
      startAnimation();
      startCamera();
    }
  }, [isFocused]);

  const startCamera = async () => {
    const { status } = await Camera.requestCameraPermissionsAsync();
    if (status === "granted") {
      setCameraPermission(true);
    } else {
      Alert.alert("Access denied");
      setCameraPermission(false);
    }
  };

  const toggleFlash = () => {
    setIsFlashOn(!isFlashOn);
  };

  const getProfileQRCodeDetails = async (codeDetails: string) => {
    setIsLoading(true);
    await apiService
      .post({
        endPoint: `${Config.BaseURL}${Config.EndPoints.GetProfileQRCodeDetails}`,
        withCredentials: true,
        payload: {
          code: codeDetails,
        },
      })
      .then((response: any) => {
        setIsLoading(false);
        if (response.status === 200) {
          navigation.navigate(SCREEN_NAMES.viewProfile, {
            ProfileID: response?.data?.data?.antro_id,
          });
          setSetScanned(false);
        }
      })
      .catch((error: any) => {
        setSetScanned(false);
        setIsLoading(false);
        if (error?.response?.status == 401) {
          handleTokenExpiry(navigation);
        } else if (error?.response?.status == 400) {
          Toast.show({
            description: JSON.stringify(error?.response?.data?.errors),
          });
          navigation.navigate(SCREEN_NAMES.home);
        } else {
          Toast.show({
            description: t("Texts.Common.ErrorMessage"),
          });
        }
      });
  };

  const onBarCodeScan = (result?: any) => {
    setIsLoading(true);
    if (
      result?.data !== "" ||
      result?.data !== null ||
      result?.data !== undefined
    ) {
      setSetScanned(true);
      getProfileQRCodeDetails(result?.data);
      setIsLoading(false);
    } else {
      Toast.show({ description: "Invalid QR Code!!!" });
    }
  };

  const startAnimation = () => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(animatedValue, {
          toValue: 1,
          duration: 1500,
          useNativeDriver: true,
        }),
        Animated.timing(animatedValue, {
          toValue: 0,
          duration: 1500,
          useNativeDriver: true,
        }),
      ])
    ).start();
  };

  const renderHeader = () => (
    <View style={styles.headerView}>
      <Header
        showBackArrow
        onPressBack={() => navigation.goBack()}
        titleStyle={styles.headerIcon}
        backIconColor={true}
      />
      <TouchableOpacity style={styles.flashButton} onPress={toggleFlash}>
        {isFlashOn ? (
          <FlashOnIcon width={38} height={38} />
        ) : (
          <FlashOffIcon width={38} height={38} />
        )}
      </TouchableOpacity>
    </View>
  );

  const renderQrSkeleton = () => (
    <View style={styles.imageContainer}>
      <View style={styles.lightTransparentArea}>
        <FastImage
          source={require("../../assets/images/scanner-png.png")}
          style={styles.lightTransparentArea}
        />
        <Animated.View
          style={{
            transform: [{ translateY: translateY }],
            bottom: "25%",
            alignSelf: "center",
          }}
        >
          <ScannerAnimation width={295} height={320} />
        </Animated.View>
      </View>
    </View>
  );

  const renderBottomView = () => (
    <View style={styles.bottomViewContainer}>
      <Text style={styles.qrCodeText}>{t("Texts.QRscreen.AlignCamera")}</Text>

      <View style={styles.bottom}>
        <Text style={styles.powerByLabel}>{t("Texts.QRscreen.PoweredBy")}</Text>
        <FastImage
          source={require("../../assets/images/antro_logo1.png")}
          style={styles.logo}
          resizeMode={FastImage.resizeMode.contain}
        />
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {isFocused && (
        <View style={styles.cameraContainer}>
          <View style={styles.blurOverlay} />
          {cameraPermission && (
            <Camera
              type={CameraType}
              style={styles.cameraView}
              ref={ref}
              zoom={zoom}
              focusDepth={1}
              ratio="16:9"
              whiteBalance={1}
              flashMode={isFlashOn ? "torch" : "off"}
              barCodeScannerSettings={{
                barCodeTypes: Platform.OS === "ios" ? undefined : ["qr"], //need to test in ios
              }}
              onBarCodeScanned={(scanningResult) =>
                !setScanned && onBarCodeScan(scanningResult)
              }
            >
              <>
                {renderHeader()}
                {renderQrSkeleton()}
                {renderBottomView()}
                <View style={styles.clearCenter} />
              </>
            </Camera>
          )}
        </View>
      )}
      <Loader visible={isLoading} />
    </SafeAreaView>
  );
};
export default QRScannerScreen;
