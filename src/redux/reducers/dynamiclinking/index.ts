import { PayloadAction, createSlice } from "@reduxjs/toolkit";

export const initialState = {
  linkDetails: null,
};

const dynamicSlice = createSlice({
  name: "dynamic",
  initialState,
  reducers: {
    setDynamicLinkData(state, { payload }: PayloadAction<any>) {
      return (state = { ...state, ...payload });
    },
    setDynamicLinkDetails: (state, action: PayloadAction<any>) => {
      state.linkDetails = action.payload;
    },
    clearDynamicLinkSlice: (state) => {
      Object.assign(state, initialState);
    },
  },
});

export const {
  setDynamicLinkData,
  clearDynamicLinkSlice,
  setDynamicLinkDetails,
} = dynamicSlice.actions;

export default dynamicSlice.reducer;
