import { StyleSheet } from "react-native";
import { WINDOW_WIDTH, normalize } from "../../utils/normalize";
import { appColor } from "../../constants/colors";
import Fonts from "../../constants/fonts";
import { RFValue } from "react-native-responsive-fontsize";

export const styles = StyleSheet.create({
  safeAreaMain: {
    flex: 1,
    backgroundColor: appColor.bgColor,
  },
  container: {
    paddingHorizontal: normalize(30),
  },
  headerContainer: {
    paddingLeft: normalize(12),
    paddingTop: normalize(15),
    alignSelf: "center",
    marginBottom: normalize(24),
  },

  textInput: { marginBottom: normalize(16) },
  outlineStyle: { borderRadius: normalize(16) },
  continueButtonMain: {
    width: WINDOW_WIDTH / 1.2,
    alignSelf: "center",
  },
  error: {
    color: appColor.InputError,
    fontSize: RFValue(13),
    lineHeight: normalize(17),
    fontFamily: Fonts.Regular,
    paddingBottom: normalize(8),
  },
});
