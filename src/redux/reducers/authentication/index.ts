import { PayloadAction, createSlice } from "@reduxjs/toolkit";
import { KEY, IAuthentication } from "../../types/authentication";

export const initialState: IAuthentication = {
  authenticationEntity: {},
  basicUserDetails: {},
  isDetailsSubmitted: false,
  faceDetected: "no",
  faceTooBig: "no",
  detectionsList: ["BLINK", "ZOOM_OUT", "DETECT_FACE_DEPTH"],
  currentDetectionIndex: 0,
  progressFill: 0,
  processComplete: false,
  isNumberUpdated: false,
};

const authenticationSlice = createSlice({
  name: KEY,
  initialState,
  reducers: {
    setAuthenticate(state, { payload }: PayloadAction<any>) {
      return (state = { ...state, ...payload });
    },
    setAuthenticationEntity: (state, action: PayloadAction<any>) => {
      state.authenticationEntity = action.payload;
    },
    setBasicUserDetails: (state, action: PayloadAction<any>) => {
      state.basicUserDetails = action.payload;
    },
    setDetailsSubmitted: (state, action: PayloadAction<boolean>) => {
      state.isDetailsSubmitted = action.payload;
    },
    clearAuthenticationSlice: (state) => {
      Object.assign(state, initialState);
    },
    setFaceDetected: (state, action: PayloadAction<any>) => {
      if (action.payload === "yes") {
        state.faceDetected = action.payload;
      } else {
        state = initialState;
      }
    },
    setFaceTooBig: (state, action: PayloadAction<any>) => {
      state.faceTooBig = action.payload;
    },
    setNextDetection: (state) => {
      const nextDetectionIndex = state.currentDetectionIndex + 1;
      if (nextDetectionIndex === state.detectionsList.length) {
        state.processComplete = true;
      } else {
        state.currentDetectionIndex = nextDetectionIndex;
      }
    },
    setCurrentIndex: (state, action: PayloadAction<any>) => {
      state.currentDetectionIndex = action.payload;
    },
    setisNumberUpdated: (state, action: PayloadAction<any>) => {
      state.isNumberUpdated = action.payload;
    },
    setProgressFill: (state, action: PayloadAction<any>) => {
      state.progressFill = action.payload;
    },
  },
});

export const {
  setAuthenticate,
  setAuthenticationEntity,
  setBasicUserDetails,
  setDetailsSubmitted,
  clearAuthenticationSlice,
  setFaceDetected,
  setFaceTooBig,
  setNextDetection,
  setCurrentIndex,
  setisNumberUpdated,
  setProgressFill,
} = authenticationSlice.actions;

export default authenticationSlice.reducer;
