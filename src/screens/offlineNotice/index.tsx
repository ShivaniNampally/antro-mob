import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  Platform,
  AppState,
  NativeModules,
  SafeAreaView,
} from "react-native";
import NetInfo, { NetInfoState } from "@react-native-community/netinfo";

import { styles } from "./styles";
import { Offline } from "../../assets/svg";
import { useTranslation } from "react-i18next";

/**
 * OfflineNotice component detects the network connectivity status of the device and displays a notice when the device is offline.
 *
 * Features:
 * - Monitors network connectivity using NetInfo.
 * - Checks the connectivity state on app state changes for iOS.
 * - Displays an offline notice when the device is not connected to the internet.
 */
const offlineNotice = () => {
  const { t } = useTranslation();
  /**
   * State to manage the connectivity status.
   * @type {boolean}
   */
  const [isConnected, setIsConnected] = useState(true);

  useEffect(() => {
    /**
     * Event listener for network connectivity changes.
     * Updates the `isConnected` state based on network status.
     */
    const unsubscribe = NetInfo.addEventListener((state: NetInfoState) => {
      if (state.isConnected === true) {
        setIsConnected(true);
      } else {
        setIsConnected(false);
      }
    });

    /**
     * Initial fetch to determine the current network state.
     */
    NetInfo.fetch().then((state: NetInfoState) => {
      if (state.isConnected === true) {
        setIsConnected(true);
      } else {
        setIsConnected(false);
      }
    });

    /**
     * Event listener for app state changes (foreground, background, inactive).
     * Specific handling for iOS to check WiFi and cellular connectivity when app becomes active.
     */
    const subAppState = AppState.addEventListener(
      "change",
      async (nextAppState) => {
        if (
          Platform.OS === "ios" &&
          nextAppState === t("Texts.AppStates.Active")
        ) {
          let wifiState = await NativeModules.RNCNetInfo.getCurrentState(
            "wifi"
          );
          let cellularState = await NativeModules.RNCNetInfo.getCurrentState(
            "cellular"
          );
          if (
            wifiState?.isConnected === true ||
            cellularState?.isConnected === true
          ) {
            setIsConnected(true);
          } else {
            setIsConnected(false);
          }
        }
      }
    );

    /**
     * Cleanup function to remove event listeners when the component unmounts.
     */
    return () => {
      if (subAppState) {
        subAppState.remove();
      }
      unsubscribe();
    };
  }, [isConnected]);

  /**
   * MiniOfflineSign component renders the offline notice UI when the device is not connected to the internet.
   *
   * @returns {JSX.Element} Offline notice UI.
   */
  const MiniOfflineSign = () => {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.offlineContainer}>
          <Offline style={styles.img} />
          <Text style={styles.offlineText}>{t("Texts.Offline.Offline")}</Text>
          <Text style={styles.label}>{t("Texts.Offline.Label")}</Text>
        </View>
      </SafeAreaView>
    );
  };

  /**
   * Conditional rendering to display the MiniOfflineSign component when the device is offline.
   */
  if (!isConnected) {
    return <MiniOfflineSign />;
  }
  return null;
};

export default offlineNotice;
