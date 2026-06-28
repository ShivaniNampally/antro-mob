import * as React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { SCREEN_NAMES } from "../constants";
import {
  Home,
  ShareProfile,
  SideMenu,
  SearchScreen,
  StyleProfile,
  QRScanner,
  PrivacyPolicy,
  ProfileDetails,
  MessageScreen,
  DocumentsScreen,
  UploadDocumentsScreen,
  ShowProfileImage,
  CreatePasscode,
  CreatePassword,
  ForgotPassword,
  SessionScreen,
  GeoLocation,
  Notification,
  ChatGroupInfo,
  ChatDetail,
  MessageInfo,
  EventDetails,
  AnnouncementDetails,
  Calendar,
  CreateProfile,
  UpdateProfile,
  UserDetails,
  SettingScreen,
  ManageAccount,
  FieldPrivacy,
  AuthenticCaller,
  AddContact,
  ContactDetails,
  DialerScreen,
  LikesList,
} from "../screens";
import ProfileCardSkeleton from "../components/skeleton/cardSkeleton";
import { Suspense } from "react";
import ViewSkeleton from "../components/skeleton/viewSkeleton";
import CreateProfileSkeleton from "../components/skeleton/profileSkeleton";
import ModalScreen from "../screens/modalScreen";
import { useDispatch, useSelector } from "react-redux";
import { setIncomingNumber } from "../redux/reducers/login";

const Stack = createNativeStackNavigator();

const AppNavigator = () => {
  const { incomingNumber } = useSelector((state: any) => state.login);
  const dispatch = useDispatch();

  const SimilarProfiles = React.lazy(
    () => import("../screens/similarProfiles")
  );
  const SavedProfile = React.lazy(() => import("../screens/savedProfile"));
  const MyProfile = React.lazy(() => import("../screens/myProfile"));
  const AddressBook = React.lazy(() => import("../screens/addressBook"));
  const ViewProfile = React.lazy(() => import("../screens/viewProfile"));
  const ProfileExtraDetails = React.lazy(
    () => import("../screens/profileExtraDetails")
  );

  const withSuspense = (Component: any, Fallback: any) => {
    return ({ fallbackProps, ...props }: any) => (
      <Suspense fallback={<Fallback {...fallbackProps} />}>
        <Component {...props} />
      </Suspense>
    );
  };

  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        gestureEnabled: false,
      }}
    >
      <Stack.Screen
        name={SCREEN_NAMES.home}
        component={Home}
        options={{
          animation: "fade",
        }}
      />
      <Stack.Screen name="ModalScreen">
        {(props) => (
          <ModalScreen
            {...props}
            number={incomingNumber}
            onClose={dispatch(setIncomingNumber(null))}
          />
        )}
      </Stack.Screen>

      <Stack.Screen
        name={SCREEN_NAMES.Notification}
        component={Notification}
        options={{
          animation: "fade",
        }}
      />

      <Stack.Screen
        name={SCREEN_NAMES.createpasscode}
        component={CreatePasscode}
        options={{
          animation: "fade",
        }}
      />

      <Stack.Screen
        name={SCREEN_NAMES.forgotpassword}
        component={ForgotPassword}
        options={{
          animation: "fade",
        }}
      />
      <Stack.Screen
        name={SCREEN_NAMES.shareprofile}
        component={ShareProfile}
        options={{
          animation: "fade",
        }}
      />
      <Stack.Screen
        name={SCREEN_NAMES.viewProfile}
        component={withSuspense(ViewProfile, ViewSkeleton)}
        options={{
          animation: "fade",
        }}
      />
      <Stack.Screen
        name={SCREEN_NAMES.sidemenu}
        component={SideMenu}
        options={{
          animation: "fade",
        }}
      />
      <Stack.Screen
        name={SCREEN_NAMES.search}
        component={SearchScreen}
        options={{
          animation: "fade",
        }}
      />
      <Stack.Screen
        name={SCREEN_NAMES.profileExtraDetails}
        component={withSuspense(ProfileExtraDetails, (props: any) => (
          <CreateProfileSkeleton {...props} fieldCount={8} showImage={false} />
        ))}
        options={{
          animation: "fade",
        }}
      />
      <Stack.Screen
        name={SCREEN_NAMES.styleProfile}
        component={StyleProfile}
        options={{
          animation: "fade",
        }}
      />
      <Stack.Screen
        name={SCREEN_NAMES.createProfile}
        component={CreateProfile}
        options={{
          animation: "fade",
        }}
      />
      <Stack.Screen
        name={SCREEN_NAMES.myProfile}
        component={withSuspense(MyProfile, ProfileCardSkeleton)}
        options={{
          animation: "fade",
        }}
      />
      <Stack.Screen
        name={SCREEN_NAMES.savedProfiles}
        component={withSuspense(SavedProfile, ProfileCardSkeleton)}
        options={{
          animation: "fade",
        }}
      />
      <Stack.Screen
        name={SCREEN_NAMES.qrScanner}
        component={QRScanner}
        options={{}}
      />
      <Stack.Screen
        name={SCREEN_NAMES.updateProfile}
        component={UpdateProfile}
        options={{
          animation: "fade",
        }}
      />
      <Stack.Screen
        name={SCREEN_NAMES.geoLocation}
        component={GeoLocation}
        options={{
          animation: "fade",
        }}
      />
      <Stack.Screen
        name={SCREEN_NAMES.addressBook}
        component={withSuspense(AddressBook, ProfileCardSkeleton)}
        options={{
          animation: "fade",
        }}
      />
      <Stack.Screen
        name={SCREEN_NAMES.privacyPolicy}
        component={PrivacyPolicy}
        options={{
          animation: "fade",
        }}
      />
      <Stack.Screen
        name={SCREEN_NAMES.fieldPrivacy}
        component={FieldPrivacy}
        options={{
          animation: "fade",
        }}
      />
      <Stack.Screen
        name={SCREEN_NAMES.similarProfiles}
        component={withSuspense(SimilarProfiles, ProfileCardSkeleton)}
        options={{
          animation: "fade",
        }}
      />
      <Stack.Screen
        name={SCREEN_NAMES.settingScreen}
        component={SettingScreen}
        options={{
          animation: "fade",
        }}
      />
      <Stack.Screen
        name={SCREEN_NAMES.userDetails}
        component={UserDetails}
        options={{
          animation: "fade",
        }}
      />
      <Stack.Screen
        name={SCREEN_NAMES.manageAccount}
        component={ManageAccount}
        options={{
          animation: "fade",
        }}
      />
      <Stack.Screen
        name={SCREEN_NAMES.createpassword}
        component={CreatePassword}
        options={{
          animation: "fade",
        }}
      />
      <Stack.Screen
        name={SCREEN_NAMES.showProfileDetails}
        component={ProfileDetails}
        options={{
          animation: "fade",
        }}
      />
      <Stack.Screen
        name={SCREEN_NAMES.messages}
        component={MessageScreen}
        options={{
          animation: "fade",
        }}
      />
      <Stack.Screen
        name={SCREEN_NAMES.ChatDetail}
        component={ChatDetail}
        options={{
          animation: "fade",
        }}
      />
      <Stack.Screen
        name={SCREEN_NAMES.ChatGroupInfo}
        component={ChatGroupInfo}
        options={{
          animation: "fade",
        }}
      />
      <Stack.Screen
        name={SCREEN_NAMES.AnnouncementDetails}
        component={AnnouncementDetails}
        options={{
          animation: "fade",
        }}
      />
      <Stack.Screen
        name={SCREEN_NAMES.EventDetails}
        component={EventDetails}
        options={{
          animation: "fade",
        }}
      />
      <Stack.Screen
        name={SCREEN_NAMES.MessageInfo}
        component={MessageInfo}
        options={{
          animation: "fade",
        }}
      />
      <Stack.Screen
        name={SCREEN_NAMES.documentsScreen}
        component={DocumentsScreen}
        options={{
          animation: "fade",
        }}
      />
      <Stack.Screen
        name={SCREEN_NAMES.uploadDocument}
        component={UploadDocumentsScreen}
        options={{
          animation: "fade",
        }}
      />
      <Stack.Screen
        name={SCREEN_NAMES.showProfileImage}
        component={ShowProfileImage}
        options={{
          animation: "fade",
        }}
      />
      <Stack.Screen
        name={SCREEN_NAMES.sessionScreen}
        component={SessionScreen}
        options={{
          animation: "fade",
        }}
      />
      <Stack.Screen
        name={SCREEN_NAMES.calendar}
        component={Calendar}
        options={{
          animation: "fade",
        }}
      />
      <Stack.Screen
        name={SCREEN_NAMES.authenticCaller}
        component={AuthenticCaller}
        options={{
          animation: "fade",
          headerShown: false,
        }}
      />
      <Stack.Screen
        name={SCREEN_NAMES.addContact}
        component={AddContact}
        options={{
          animation: "fade",
          headerShown: false,
        }}
      />
      <Stack.Screen
        name={SCREEN_NAMES.contactDetails}
        component={ContactDetails}
        options={{
          animation: "fade",
          headerShown: false,
        }}
      />
      <Stack.Screen
        name={SCREEN_NAMES.dialerScreen}
        component={DialerScreen}
        options={{
          animation: "fade",
          headerShown: false,
        }}
      />
      <Stack.Screen
        name={SCREEN_NAMES.likesList}
        component={LikesList}
        options={{
          animation: "fade",
          headerShown: false,
        }}
      />
    </Stack.Navigator>
  );
};

export default AppNavigator;
