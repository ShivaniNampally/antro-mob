import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  AppState,
  NativeEventSubscription,
  NativeModules,
  Platform,
  UIManager,
} from "react-native";
import NetInfo, { NetInfoState } from "@react-native-community/netinfo";
import { useTranslation } from "react-i18next";
import JailMonkey from "jail-monkey";
import SplashScreen from "react-native-splash-screen";

import navigationService from "../../navigation/navigationService";
import AppRoute from "../../navigation";
import { SCREEN_NAMES } from "../../constants";
import { setActiveBottomTabIndex } from "../../redux/reducers/login";
import { RootState } from "../../redux/store";

const AppStateNativeModule = NativeModules.AppState;

if (Platform.OS === "android") {
  UIManager.setLayoutAnimationEnabledExperimental &&
    UIManager.setLayoutAnimationEnabledExperimental(true);
}

const RootScreen = () => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  let appStateSubscription: NativeEventSubscription;
  const isLoggedIn = useSelector((state: RootState) => state.login.isLoggedIn);
  const isUserLoggedOut = useSelector(
    (state: RootState) => state.login.isUserLoggedOut
  );
  const [appState, setAppState] = useState(AppState.currentState);
  const [isAppStateChange, setIsAppStateChange] = useState(false);
  const [isOffline, setIsOffline] = useState(false); // State to track offline status

  const verifyJailBroken = () => {
    if (
      JailMonkey.isJailBroken() &&
      Object.keys(navigationService).length > 0
    ) {
      navigationService.navigate(SCREEN_NAMES.jailBreak);
    }
  };

  const handleAppState = (nextAppState: any) => {
    if (
      appState.match(/inactive|background/) &&
      nextAppState === t("Texts.AppStates.Active")
    ) {
      setIsAppStateChange(true);
      verifyJailBroken();
    }

    setAppState(nextAppState);
  };

  const initAppStateListener = () => {
    try {
      AppStateNativeModule.getCurrentAppState(
        (res: { app_state: any }) => {
          handleAppState(res.app_state);
        },
        () => {}
      );
    } catch (e) {}

    appStateSubscription = AppState.addEventListener("change", handleAppState);
  };

  // Monitor network connectivity
  useEffect(() => {
    const handleNetworkChange = (state: NetInfoState) => {
      setIsOffline(!state.isConnected);
    };
    const unsubscribe = NetInfo.addEventListener(handleNetworkChange);
    NetInfo.fetch().then(handleNetworkChange);

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    initAppStateListener();
    return () => appStateSubscription.remove();
  }, []);

  useEffect(() => {
    if (isOffline) {
      return;
    }
    if (
      !isAppStateChange &&
      isLoggedIn === true &&
      isUserLoggedOut === false &&
      Object.keys(navigationService).length > 0
    ) {
      navigationService.navigate(SCREEN_NAMES.home);
      dispatch(setActiveBottomTabIndex(0));
    }
    if (
      !isAppStateChange &&
      isUserLoggedOut === true &&
      Object.keys(navigationService).length > 0
    ) {
      navigationService.navigate(SCREEN_NAMES.sessionScreen);
    }
    setTimeout(() => {
      SplashScreen.hide();
    }, 1200);
  }, [isLoggedIn, isUserLoggedOut, isAppStateChange, isOffline]);

  // Show offline notice if offline
  if (isOffline) {
    return null;
  }

  return <AppRoute />;
};

export default RootScreen;
