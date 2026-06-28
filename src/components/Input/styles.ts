import { StyleSheet } from "react-native";
import { WINDOW_WIDTH, normalize } from "../../utils/normalize";
import { appColor } from "../../constants/colors";
import { Fonts } from "../../constants/fonts";
import { RFValue } from "react-native-responsive-fontsize";

export const styles = StyleSheet.create({
  inputContainer: {
    width: "100%",
    height: normalize(52),
    borderRadius: normalize(16),
  },
  wrapInput: {
    flex: 1,
    justifyContent: "center",
  },
  textInput: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
  },
  input: {
    fontSize: RFValue(13),
    lineHeight: normalize(21),
    color: appColor.black,
    fontFamily: Fonts.Regular,
    borderRadius: normalize(30),
    paddingHorizontal: normalize(5),
    height: normalize(53),
  },

  isFocusBorder: {
    borderColor: appColor.placeHolder,
  },
  label: {
    fontSize: RFValue(13),
    lineHeight: normalize(17),
    color: appColor.black,
    fontFamily: Fonts.Regular,
  },
  textError: {
    color: appColor.InputError,
    fontSize: RFValue(13),
    lineHeight: normalize(17),
    fontFamily: Fonts.Regular,
    marginTop: normalize(10),
  },
  outline: { borderRadius: normalize(16), height: normalize(53) },
});
