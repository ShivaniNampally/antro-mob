// src/utils/appUtilities/SimulatedFCMCallHandler.ts

import messaging from "@react-native-firebase/messaging";
import RNCallKeep from "react-native-callkeep";
import { Platform, NativeModules } from "react-native";

/**
 * ✅ Handles incoming FCM call data and shows popup overlay (Android) or CallKeep UI (iOS)
 * This simulates Telegram-style incoming calls.
 */

export const initializeSimulatedCallHandler = () => {
  messaging().onMessage(async (remoteMessage) => {
    console.log("[FCM Foreground Message]", remoteMessage);
    handleCallPayload(remoteMessage?.data);
  });

  messaging().setBackgroundMessageHandler(async (remoteMessage) => {
    console.log("[FCM Background Message]", remoteMessage);
    handleCallPayload(remoteMessage?.data);
  });
};

/**
 * Extracts call details from payload and displays overlay or CallKeep UI
 * @param data { callerName: string, phoneNumber: string }
 */
const handleCallPayload = (data?: any) => {
  if (!data || !data.callerName || !data.phoneNumber) return;

  const callerName = String(data.callerName);
  const phoneNumber = String(data.phoneNumber);
  const uuid = "call-" + Date.now();

  if (Platform.OS === "android") {
    NativeModules.IncomingCallModule?.showOverlayWithData?.(
      callerName,
      phoneNumber
    );
  } else if (Platform.OS === "ios") {
    RNCallKeep.displayIncomingCall(
      uuid,
      callerName,
      callerName,
      "generic",
      true
    );
  }
};
