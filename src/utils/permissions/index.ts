import { Toast } from "native-base";
import { Alert, Linking, Platform } from "react-native";
import {
  Permission,
  check,
  openSettings,
  request,
} from "react-native-permissions";

export const checkPermission = async (
  permissions: Permission,
  cb: (value: string) => void
) => {
  check(permissions)
    .then((result) => {
      if (result === "granted") {
        cb(result);
      } else {
        requestPermission(permissions, cb);
      }
    })
    .catch((error) => {});
};

export const requestPermission = async (
  permissions: Permission,
  cb: (value: string) => void
) => {
  request(permissions)
    .then((result) => {
      if (result === "granted") {
        cb(result);
      } else {
        cb(result);
      }
    })
    .catch((error) => {});
};

export const openAppSettings = () => {
  if (Platform.OS === "ios") {
    openSettings().catch(() => {
      Toast.show({
        description: "Unable to open settings. Please do it manually.",
      });
    });
  } else {
    Linking.openSettings().catch(() => {
      Toast.show({
        description: "Unable to open settings. Please do it manually.",
      });
    });
  }
};

/**
 * Show an alert prompting the user to go to the app settings.
 * This is used when permissions are denied or set to "never ask again".
 */
export const showSettingsAlert = (permissionType: string) => {
  Alert.alert(
    "Permission Required",
    `${permissionType} permission is required to use this feature. Please enable it from the app settings.`,
    [
      { text: "Cancel", style: "cancel" },
      { text: "Go to Settings", onPress: () => Linking.openSettings() },
    ],
    { cancelable: false }
  );
};
