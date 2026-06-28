import * as React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { NativeBaseProvider } from "native-base";
import { Platform, SafeAreaView, StatusBar, View } from "react-native";
import { useSelector } from "react-redux";

import AppNavigator from "./AppNavigator";
import AuthNavigator from "./AuthNavigator";
import { selectIsLoggedIn } from "../redux/reducers/login";
import navigationService from "./navigationService";
import { theme } from "../constants/theme";
import { styles } from "./styles";
import { appColor } from "../constants/colors";

const AppRoute = () => {
  const isLoggedIn = useSelector(selectIsLoggedIn);

  return (
    <SafeAreaView style={styles.safeAreaView}>
      <StatusBar
        barStyle="light-content"
        backgroundColor={
          Platform.OS === "ios" ? "transparent" : appColor.bgColor
        }
        translucent={Platform.OS === "ios"}
      />
      {Platform.OS === "ios" && (
        <View
          style={{
            backgroundColor: appColor.bgColor,
          }}
        />
      )}

      <NativeBaseProvider theme={theme}>
        <NavigationContainer
          ref={(navigatorRef) =>
            navigationService.setTopLevelNavigator(navigatorRef)
          }
        >
          {isLoggedIn ? <AppNavigator /> : <AuthNavigator />}
        </NavigationContainer>
      </NativeBaseProvider>
    </SafeAreaView>
  );
};

export default AppRoute;
