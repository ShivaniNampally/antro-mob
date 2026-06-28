import { PayloadAction, createSlice } from "@reduxjs/toolkit";
import { ILogin, KEY } from "../../types/login";
import { SCREEN_NAMES } from "../../../constants";

export const initialState: ILogin = {
  access: "",
  data: "",
  is_staff: false,
  refresh: "",
  user_data: {
    organisation: {},
    email: null,
    phone_number: null,
    first_name: null,
    last_name: null,
    username: null,
    image: null,
    id: null,
    is_passcode_enabled_ind: false,
    is_fingerprint_enabled_ind: false,
    is_password_save_ind: true,
    is_passcode_save_ind: false,
    is_phone_number_verified_ind: false,
    is_email_verified_ind: false,
  },
  initialRoute: SCREEN_NAMES.splash,
  activeTab: 0,
  activeProfile: {},
  isLoggedIn: false,
  loginDetails: null,
  verification_pending: false,
  passcodeValue: null,
  passwordValue: null,
  isUserLoggedOut: false,
  incomingNumber: null,
  // Profile request modal state
  showProfileRequestModal: false,
  profileRequestData: null
};

const loginSlice = createSlice({
  name: KEY,
  initialState,
  reducers: {
    setLoginInfo(state, { payload }: PayloadAction<any>) {
      return (state = { ...state, ...payload });
    },
    clearLoginSlice: (state) => {
      Object.assign(state, initialState);
    },
    setInitialRoute: (state, action: PayloadAction<any>) => {
      state.initialRoute = action.payload;
    },
    setIncomingNumber: (state, action: PayloadAction<any>) => {
      state.incomingNumber = action.payload;
    },
    setActiveBottomTabIndex: (state, action: PayloadAction<any>) => {
      state.activeTab = action.payload;
    },
    setActiveProfile: (state, action: PayloadAction<any>) => {
      state.activeProfile = action.payload;
    },
    setIsLoggedIn: (state, action: PayloadAction<boolean>) => {
      state.isLoggedIn = action.payload;
    },
    setLoginDetails: (state, action: PayloadAction<any>) => {
      state.loginDetails = action.payload;
    },
    setAccessToken: (state, action: PayloadAction<any>) => {
      state.access = action.payload;
    },
    setVerificationPending: (state, action: PayloadAction<any>) => {
      state.verification_pending = action.payload;
    },
    setUserData: (state, action: PayloadAction<any>) => {
      state.user_data = action.payload;
    },
    setRefreshToken: (state, action: PayloadAction<any>) => {
      state.refresh = action.payload;
    },
    setPasscodeValue: (state, action: PayloadAction<string>) => {
      state.passcodeValue = action.payload;
    },
    setPasswordValue: (state, action: PayloadAction<boolean>) => {
      state.passwordValue = action.payload;
    },
    setIsUserLoggedOut: (state, action: PayloadAction<boolean>) => {
      state.isUserLoggedOut = action.payload;
    },
    updateUserDataField: (
      state,
      action: PayloadAction<{ field: string; value: any }>
    ) => {
      state.user_data = {
        ...state.user_data,
        [action.payload.field]: action.payload.value,
      };
    },
    // Profile request modal actions
    showProfileRequestModal: (state, action: PayloadAction<any>) => {
      state.showProfileRequestModal = true;
      state.profileRequestData = action.payload;
    },
    hideProfileRequestModal: (state) => {
      state.showProfileRequestModal = false;
      state.profileRequestData = null;
    },
  },
});

export const {
  setLoginInfo,
  clearLoginSlice,
  setInitialRoute,
  setIncomingNumber,
  setActiveBottomTabIndex,
  setActiveProfile,
  setIsLoggedIn,
  setLoginDetails,
  setAccessToken,
  setVerificationPending,
  setUserData,
  setRefreshToken,
  setPasscodeValue,
  setPasswordValue,
  setIsUserLoggedOut,
  updateUserDataField,
  showProfileRequestModal,
  hideProfileRequestModal,
} = loginSlice.actions;

export const selectIsLoggedIn = (state: any) => state.login.isLoggedIn;

export default loginSlice.reducer;
