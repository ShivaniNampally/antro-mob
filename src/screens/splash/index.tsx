import React, { useEffect, useState } from "react";
import dynamicLinks from "@react-native-firebase/dynamic-links";
import { SafeAreaView, Platform, Alert, NativeModules } from "react-native";
import { Toast } from "native-base";
import FastImage from "react-native-fast-image";
import { useDispatch, useSelector } from "react-redux";
import {
  check,
  request,
  PERMISSIONS,
  RESULTS,
  requestNotifications,
  checkNotifications,
} from "react-native-permissions";
import { useTranslation } from "react-i18next";

import { styles } from "./styles";
import { Config as Configuration } from "../../api/config";
import { Loader } from "../../components";
import { SCREEN_NAMES } from "../../constants";
import { apiService } from "../../api/apiservice";
import { showSettingsAlert } from "../../utils/permissions";
import {
  selectPermissions,
  setCameraPermission,
  setDeviceLocation,
  setHasSeenIntro,
  setLocationPermission,
  setNotificationPermission,
} from "../../redux/reducers/permissions";
import { handleTokenExpiry } from "../../utils/functions";

const { OverlayPermission } = NativeModules;

const Splash = ({ navigation }: any) => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const { hasSeenIntro } = useSelector(selectPermissions);
  const [isLoading, setIsLoading] = useState(false);
  const [linkCode, setLinkCode] = useState<string>("");

  useEffect(() => {
    checkPermissions();
  }, []);

  /**
   * Check and request necessary permissions for the app.
   */
  const checkPermissions = async () => {
    try {
      await requestCameraPermissions();
      await requestLocationPermissions();
      await requestPhoneStatePermission();
      await requestCallLogPermission();
      await requestOverlayPermission();
      await requestNotificationPermissions();
      // Navigate after permission check
      if (!hasSeenIntro) {
        dispatch(setHasSeenIntro(true));
        navigation.navigate(SCREEN_NAMES.introScreen);
      } else {
        decodeDlinkDetails();
      }
    } catch (error) {
      console.error("Permission check error:", error);
      showToast("An error occurred while checking permissions.");
    }
  };
  /**
   * ✅ Request Notification Permissions for both iOS and Android
   */
  const requestNotificationPermissions = async () => {
    if (Platform.OS === "ios") {
      const { status } = await requestNotifications([
        "alert",
        "sound",
        "badge",
      ]);
      if (status === RESULTS.GRANTED) {
        dispatch(setNotificationPermission(true));
      } else {
        dispatch(setNotificationPermission(false));
        Toast.show({
          description:
            "Notification permission denied. Please enable it from settings.",
        });
      }
    } else {
      // ✅ Android flow
      const notificationPermissionStatus: any = await checkNotifications();

      if (notificationPermissionStatus?.status === RESULTS.GRANTED) {
        dispatch(setNotificationPermission(true));
      } else if (notificationPermissionStatus?.status === RESULTS.BLOCKED) {
        dispatch(setNotificationPermission(false));
        showSettingsAlert("Notifications");
      } else {
        const { status } = await requestNotifications([
          "alert",
          "badge",
          "sound",
        ]);
        if (status === RESULTS.GRANTED) {
          dispatch(setNotificationPermission(true));
        } else {
          dispatch(setNotificationPermission(false));
          Toast.show({
            description:
              "Notification permission denied. Please enable it from settings.",
          });
        }
      }
    }
  };
  /**
   * Request Camera Permissions.
   */
  const requestCameraPermissions = async () => {
    const permissionType =
      Platform.OS === "ios"
        ? PERMISSIONS.IOS.CAMERA
        : PERMISSIONS.ANDROID.CAMERA;
    const cameraPermissionStatus = await check(permissionType);

    if (cameraPermissionStatus === RESULTS.GRANTED) {
      dispatch(setCameraPermission(true));
    } else if (cameraPermissionStatus === RESULTS.BLOCKED) {
      dispatch(setCameraPermission(false));
      showSettingsAlert("Camera");
    } else {
      const cameraRequestResult = await request(permissionType);
      dispatch(setCameraPermission(cameraRequestResult === RESULTS.GRANTED));
    }
  };

  /**
   * Request location permissions for iOS and Android.
   */
  const requestLocationPermissions = async () => {
    let locationPermission =
      Platform.OS === "ios"
        ? PERMISSIONS.IOS.LOCATION_WHEN_IN_USE
        : PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION;

    const locationPermissionStatus = await check(locationPermission);

    if (locationPermissionStatus === RESULTS.GRANTED) {
      dispatch(setLocationPermission(true));
      return;
    } else if (locationPermissionStatus === RESULTS.BLOCKED) {
      dispatch(setLocationPermission(false));
      showSettingsAlert("Location");
      return;
    }

    // Request 'WHEN_IN_USE' first
    const locationRequestResult = await request(locationPermission);

    if (locationRequestResult === RESULTS.GRANTED) {
      dispatch(setLocationPermission(true));

      // If granted 'WHEN_IN_USE', try requesting 'ALWAYS'
      if (Platform.OS === "ios") {
        const alwaysPermissionStatus = await request(
          PERMISSIONS.IOS.LOCATION_ALWAYS
        );

        if (alwaysPermissionStatus === RESULTS.GRANTED) {
          dispatch(setLocationPermission(true));
        }
      }
    } else {
      dispatch(setLocationPermission(false));
      showToast("Location permission denied. Please enable it from settings.");
    }
  };

  /**
   * Request phone state permissions for Android.
   */
  const requestPhoneStatePermission = async () => {
    if (Platform.OS === "android") {
      const sdkInt = Platform.Version;
      if (sdkInt <= 29) {
        const status = await check(PERMISSIONS.ANDROID.READ_PHONE_STATE);
        console.log(status);
        if (status === RESULTS.GRANTED) return;

        const result = await request(PERMISSIONS.ANDROID.READ_PHONE_STATE);
        if (result !== RESULTS.GRANTED) showSettingsAlert("Phone State");
      }
    }
  };

  /**
   * Request call logs permissions for Android.
   */
  const requestCallLogPermission = async () => {
    if (Platform.OS === "android") {
      const status = await check(PERMISSIONS.ANDROID.READ_CALL_LOG);
      if (status === RESULTS.GRANTED) return;

      const result = await request(PERMISSIONS.ANDROID.READ_CALL_LOG);
      if (result !== RESULTS.GRANTED) showSettingsAlert("Call Log");
    }
  };

  /**
   * Request overlay permissions for Android.
   */
  const requestOverlayPermission = async (): Promise<boolean> => {
    if (Platform.OS !== "android") return true;

    try {
      const granted = await OverlayPermission.canDrawOverlays();
      if (!granted) {
        Alert.alert(
          "Overlay Permission Required",
          "This app needs permission to draw over other apps to show incoming call popups.",
          [
            {
              text: "Open Settings",
              onPress: () => {
                OverlayPermission.openOverlaySettings();
              },
            },
            { text: "Cancel", style: "cancel" },
          ]
        );
        return false;
      }
      return true;
    } catch (error) {
      console.error("Overlay permission check failed", error);
      return false;
    }
  };

  /**
   * Decode dynamic link details.
   */
  const decodeDlinkDetails = () => {
    dynamicLinks()
      .getInitialLink()
      .then((link) => {
        if (link?.url) {
          const linkCode = link.url.substring(link.url.indexOf("=") + 1);
          setLinkCode(linkCode);
          getDLinkDetails(linkCode);
        } else {
          navigateToLoginScreen();
        }
      })
      .catch((error) => {
        console.error("Error decoding dynamic link:", error);
        showToast("An error occurred while decoding the link.");
        navigateToLoginScreen();
      });
  };

  /**
   * Fetch dynamic link details from the server.
   */
  const getDLinkDetails = async (link?: any) => {
    setIsLoading(true);
    await apiService
      .get({
        endPoint: `${Configuration.BaseURL}${Configuration.EndPoints.GetDynamicDataDetails}${link}/`,
        withCredentials: false,
      })
      .then((response: any) => {
        setIsLoading(false);
        if (response.status === 200) {
          setTimeout(() => {
            navigation.navigate(SCREEN_NAMES.login, {
              link: link,
              data: response?.data,
              isFrom: "deeplink",
            });
          }, 100);
        } else {
          setIsLoading(false);
        }
      })
      .catch((error) => {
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

  /**
   * Navigate to the login screen.
   */
  const navigateToLoginScreen = () => {
    navigation.navigate(SCREEN_NAMES.login);
  };

  /**
   * Show toast messages (Android only).
   */
  const showToast = (message: string) => {
    Toast.show({
      description: message,
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <FastImage
        source={{ uri: t("Texts.Common.Splash") }}
        style={styles.iimg}
        resizeMode={FastImage.resizeMode.stretch}
      />
      <Loader visible={isLoading} />
    </SafeAreaView>
  );
};

export default Splash;
