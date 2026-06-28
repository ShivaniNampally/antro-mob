import React, { useEffect } from "react";
import { Provider } from "react-redux";
import analytics from "@react-native-firebase/analytics";
import { PersistGate } from "redux-persist/integration/react";
import {
  AppRegistry,
  DeviceEventEmitter,
  LogBox,
  NativeModules,
  Platform,
} from "react-native";
import messaging, {
  FirebaseMessagingTypes,
} from "@react-native-firebase/messaging";
import RNCallKeep from "react-native-callkeep";

// Local imports
import "./src/locales/i18n";
import RootScreen from "./src/screens/root";
import { persistor, store } from "./src/redux/store";
import { getDeviceInfo } from "./src/utils/deviceInfo";
import LanguageInitializer from "./src/utils/appUtilities/LanguageInitializer";
import VersionChecker from "./src/utils/appUtilities/VersionChecker";
import NetworkMonitor from "./src/utils/appUtilities/NetworkMonitor";
import FCMHandler from "./src/utils/appUtilities/FCMHandler";
import DeviceInfoFetcher from "./src/utils/appUtilities/DeviceInfoFetcher";
import ProfileRequestModal from "./src/components/ProfileRequestModal";
import NativeNotificationHandler from "./src/utils/appUtilities/NativeNotificationHandler";
import { setIncomingNumber, showProfileRequestModal } from "./src/redux/reducers/login";
import navigationService from "./src/navigation/navigationService";
import { SCREEN_NAMES } from "./src/constants";

const { OverlayPermission, NotifeeModule } = NativeModules;

/**
 * Main entry point of the application.
 */
const App: React.FC = (): JSX.Element => {
  // Ignore all logs in production (optional)
  LogBox.ignoreAllLogs(true);

  // Register headless task for incoming calls
  useEffect(() => {
    AppRegistry.registerHeadlessTask("Call", () => async (data) => {
      DeviceEventEmitter.emit("IncomingCallEvent", data);
    });
  }, []);

  // Incoming call listener
  useEffect(() => {
    const sub = DeviceEventEmitter.addListener("IncomingCallEvent", (data) => {
      console.log("📞 Incoming call received from Native:", data);
    });
    return () => sub.remove();
  }, []);

  // Debug and profile-request listeners — mounted once on app start
  useEffect(() => {
    // Debug listener: logs raw native events
    const debugSub = DeviceEventEmitter.addListener("ProfileRequestNotification", (p) => {
      console.log("DEBUG: DeviceEventEmitter got ProfileRequestNotification ->", p);
    });

    // Retry any cached profile request event that native saved while RN was down
    if (NotifeeModule && typeof NotifeeModule.retryCachedProfileRequest === "function") {
      NotifeeModule.retryCachedProfileRequest()
        .then((res: any) => console.log("retryCachedProfileRequest ->", res))
        .catch((err: any) => console.warn("retryCachedProfileRequest error ->", err));
    }

    return () => {
      debugSub.remove();
    };
  }, []);

  useEffect(() => {
    // Startup analytics event + device info fetch
    analytics().logEvent("antro_app_start");

    const fetchDeviceInfo = async () => {
      try {
        await getDeviceInfo();
      } catch (error) {
        console.error("Error fetching device info:", error);
      }
    };
    fetchDeviceInfo();

    // (Optional) other startup actions: FCM handlers commented out in your original file
    // messaging().setBackgroundMessageHandler(...)
    // messaging().onMessage(...)
  }, []);

  // Native call overlay trigger handler
  const handleIncomingCall = async (data: {
    callerName: string;
    phoneNumber: string;
  }) => {
    const uuid = "uuid-" + Date.now();

    if (Platform.OS === "android") {
      const hasPermission = await OverlayPermission.canDrawOverlays();
      if (!hasPermission) {
        OverlayPermission.openOverlaySettings();
        return;
      }

      NativeModules.IncomingCallModule?.showOverlayWithData?.(
        data.callerName,
        data.phoneNumber
      );
    } else if (Platform.OS === "ios") {
      RNCallKeep.displayIncomingCall(
        uuid,
        data.callerName,
        data.callerName,
        "generic",
        true
      );
    }
  };

  // appInvoked listener
  useEffect(() => {
    const sub = DeviceEventEmitter.addListener("appInvoked", (data) => {
      if (data?.number) {
        store.dispatch(setIncomingNumber(data.number));
      }
    });

    return () => sub.remove();
  }, []);

  // NotificationOpened listener
  useEffect(() => {
    const subscription = DeviceEventEmitter.addListener(
      "NotificationOpened",
      async (notificationData) => {
        console.log("Received notification data:", notificationData);
        navigateBasedOnNotification(notificationData);
      }
    );

    return () => subscription.remove();
  }, []);

  const navigateBasedOnNotification = async (notification: any) => {
    if (notification?.group_id) {
      navigationService.navigate(SCREEN_NAMES.ChatDetail, {
        chat_group_id: notification?.group_id,
      });
    } else if (notification?.type == "verification") {
      navigationService.navigate(SCREEN_NAMES.Notification, {
        comingFrom: "notification",
      });
    } else if (notification?.profile_id) {
      if (notification?.type === "profile") {
        navigationService.navigate(SCREEN_NAMES.viewProfile, {
          ProfileID: notification?.profile_id,
        });
      } else if (notification?.type === "account") {
        navigationService.navigate(SCREEN_NAMES.userDetails);
      } else {
        navigationService.navigate(SCREEN_NAMES.Notification);
      }
    } else if (notification?.event_id) {
      navigationService.navigate(SCREEN_NAMES.EventDetails, {
        event_id: notification?.event_id,
      });
    } else if (notification?.announcement_id) {
      navigationService.navigate(SCREEN_NAMES.AnnouncementDetails),
        {
          announcement_id: notification?.announcement_id,
        };
    }
  };

  return (
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <DeviceInfoFetcher />
        {/* <FCMHandler /> */}
        <NativeNotificationHandler />
        <LanguageInitializer />
        <VersionChecker />
        <NetworkMonitor />
        <ProfileRequestModal />
        <RootScreen />
      </PersistGate>
    </Provider>
  );
};

export default App;
