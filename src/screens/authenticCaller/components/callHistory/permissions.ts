import { PermissionsAndroid, Platform } from "react-native";

export const requestCallLogPermissions = async (): Promise<boolean> => {
  if (Platform.OS !== "android") return false;

  const permissions = [
    PermissionsAndroid.PERMISSIONS.READ_CALL_LOG,
    PermissionsAndroid.PERMISSIONS.READ_CONTACTS,
    PermissionsAndroid.PERMISSIONS.WRITE_CALL_LOG,
    PermissionsAndroid.PERMISSIONS.WRITE_CONTACTS,
    // PermissionsAndroid.PERMISSIONS.READ_PHONE_STATE,
    PermissionsAndroid.PERMISSIONS.CALL_PHONE,
  ];

  try {
    const granted = await PermissionsAndroid.requestMultiple(permissions);

    const allGranted = permissions.every(
      (perm) => granted[perm] === PermissionsAndroid.RESULTS.GRANTED
    );

    return allGranted;
  } catch (error) {
    console.error("Permission request failed:", error);
    return false;
  }
};
