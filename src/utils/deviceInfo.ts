import messaging from "@react-native-firebase/messaging";
import DeviceInfo from "react-native-device-info";

// Function to fetch device information
export async function getDeviceInfo() {
  try {
    // Get device unique ID
    const deviceId = await DeviceInfo.getUniqueId(); // Make sure to await this

    // Get FCM token
    const fcmToken = await messaging().getToken();

    return { deviceId, fcmToken };
  } catch (error) {
    return { deviceId: null, fcmToken: null }; // Return null values on error
  }
}
