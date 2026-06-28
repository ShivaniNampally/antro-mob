import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { SCREEN_NAMES } from "../constants";
import {
  IntroScreen,
  Registration,
  Aadhaar,
  VerifyAadhaar,
  AadhaarSuccess,
  MergeAccount,
  Login,
  ForgotUsername,
  CreatePasscode,
  OTPScreen,
  Splash,
  CameraScreen,
  DynamicOTPScreen,
  CorpPassword,
  CompleteProfile,
} from "../screens";

const Stack = createNativeStackNavigator();

const AuthNavigator = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        gestureEnabled: false,
      }}
      initialRouteName={SCREEN_NAMES.splash}
    >
      <Stack.Screen
        name={SCREEN_NAMES.splash}
        component={Splash}
        options={{
          animation: "fade",
        }}
      />
      <Stack.Screen
        name={SCREEN_NAMES.introScreen}
        component={IntroScreen}
        options={{
          animation: "fade",
        }}
      />
      <Stack.Screen
        name={SCREEN_NAMES.login}
        component={Login}
        options={{
          animation: "fade",
        }}
      />
      <Stack.Screen
        name={SCREEN_NAMES.corpPassword}
        component={CorpPassword}
        options={{
          animation: "fade",
        }}
      />
      <Stack.Screen
        name={SCREEN_NAMES.forgotusername}
        component={ForgotUsername}
        options={{
          animation: "fade",
        }}
      />

      <Stack.Screen
        name={SCREEN_NAMES.createpasscode}
        component={CreatePasscode as any}
        options={{
          animation: "fade",
        }}
      />
      <Stack.Screen
        name={SCREEN_NAMES.registration}
        component={Registration}
        options={{
          animation: "fade",
        }}
      />
      <Stack.Screen
        name={SCREEN_NAMES.cameraScreen}
        component={CameraScreen as any}
        options={{
          animation: "fade",
          animationDuration: 300,
          gestureEnabled: false,
        }}
      />
      <Stack.Screen
        name={SCREEN_NAMES.dynamicOTPScreen}
        component={DynamicOTPScreen as any}
        options={{
          animation: "fade",
        }}
      />
      <Stack.Screen
        name={SCREEN_NAMES.otpScreen}
        component={OTPScreen as any}
        options={{
          animation: "fade",
        }}
      />
      <Stack.Screen
        name={SCREEN_NAMES.aadhaar}
        component={Aadhaar}
        options={{
          animation: "fade",
        }}
      />
      <Stack.Screen
        name={SCREEN_NAMES.verifyAadhaar}
        component={VerifyAadhaar}
        options={{
          animation: "fade",
        }}
      />
      <Stack.Screen
        name={SCREEN_NAMES.completeProfile}
        component={CompleteProfile}
        options={{
          animation: "fade",
        }}
      />
      <Stack.Screen
        name={SCREEN_NAMES.aadhaarSuccess}
        component={AadhaarSuccess}
        options={{
          animation: "fade",
        }}
      />
      <Stack.Screen
        name={SCREEN_NAMES.mergeAccount}
        component={MergeAccount}
        options={{
          animation: "fade",
        }}
      />
    </Stack.Navigator>
  );
};

export default AuthNavigator;
