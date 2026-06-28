import { NativeModules, Platform } from "react-native";

const { NotifeeModule } = NativeModules;

/**
 * 📌 Create a Notification Channel (Android Only)
 */
export const createNotificationChannel = async (
  id: string,
  name: string,
  importance: number
) => {
  return Platform.OS === "android"
    ? await NotifeeModule.createChannel(id, name, importance)
    : "iOS handles notifications automatically";
};

/**
 * 📌 Display a Notification (Foreground & Background)
 */
export const displayNotification = async (
  id: string,
  title: string,
  body: string
) => {
  return await NotifeeModule.displayNotification(id, title, body);
};

/**
 * 📌 Initialize Notifications (Create Channel for Android)
 */
export const initialize = async () => {
  if (Platform.OS === "android") {
    await createNotificationChannel(
      "default",
      "Default Channel 1",
      4 // High Importance
    );
  }
};
