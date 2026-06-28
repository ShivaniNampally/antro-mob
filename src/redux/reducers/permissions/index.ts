import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export const KEY = "permissions";

export interface IPermissionsState {
  hasSeenIntro: boolean;
  selectedLanguage: string;
  cameraPermission: boolean;
  locationPermission: boolean;
  filePermission: boolean;
  notificationPermission: boolean;
  deviceLocation: boolean;
  contactsPermission: boolean;
}

const initialState: IPermissionsState = {
  hasSeenIntro: false,
  selectedLanguage: "en", // Default
  cameraPermission: false,
  locationPermission: false,
  filePermission: false,
  notificationPermission: false,
  deviceLocation: false,
  contactsPermission: false,
};

// Redux Slice
const permissionsSlice = createSlice({
  name: KEY,
  initialState,
  reducers: {
    setHasSeenIntro(state, action: PayloadAction<boolean>) {
      state.hasSeenIntro = action.payload;
    },

    setSelectedLanguage(state, action: PayloadAction<string>) {
      state.selectedLanguage = action.payload;
    },

    setCameraPermission(state, action: PayloadAction<boolean>) {
      state.cameraPermission = action.payload;
    },
    setLocationPermission(state, action: PayloadAction<boolean>) {
      state.locationPermission = action.payload;
    },
    setFilePermission(state, action: PayloadAction<boolean>) {
      state.filePermission = action.payload;
    },
    setNotificationPermission(state, action: PayloadAction<boolean>) {
      state.notificationPermission = action.payload;
    },
    setDeviceLocation(state, action: PayloadAction<any>) {
      state.deviceLocation = action.payload;
    },
    setContactsPermission(state, action: PayloadAction<boolean>) {
      state.deviceLocation = action.payload;
    },
  },
});

export const {
  setHasSeenIntro,
  setSelectedLanguage,
  setCameraPermission,
  setLocationPermission,
  setFilePermission,
  setNotificationPermission,
  setDeviceLocation,
  setContactsPermission,
} = permissionsSlice.actions;

export const selectPermissions = (state: { permissions: IPermissionsState }) =>
  state.permissions;

export default permissionsSlice.reducer;
