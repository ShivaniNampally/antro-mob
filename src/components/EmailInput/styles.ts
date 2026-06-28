import { StyleSheet } from "react-native";
import { RFValue } from "react-native-responsive-fontsize";

import { appColor } from "../../constants/colors";
import Fonts from "../../constants/fonts";
import { WINDOW_WIDTH, normalize } from "../../utils/normalize";

export default StyleSheet.create({
  container: {
    alignContent: "center",
  },
  phoneNumberInputContainer: {
    borderWidth: 1,
    borderRadius: normalize(8),
    height: normalize(45),
    borderColor: appColor.primary,
    width: "100%",
  },
  textInput: {
    color: appColor.black,
    height: normalize(48),
    fontSize: RFValue(13),
    lineHeight: normalize(18),
    fontFamily: Fonts.Regular,
  },
  codeStyle: {
    fontSize: RFValue(13),
    fontFamily: Fonts.Regular,
    lineHeight: normalize(18),
  },
  textContainer: {
    backgroundColor: appColor.white,
    borderLeftWidth: 2,
    borderLeftColor: appColor.primary,
    borderTopRightRadius: normalize(8),
    borderBottomRightRadius: normalize(8),
  },
  verifyText: {
    position: "absolute",
    right: normalize(15),
    fontFamily: Fonts.SemiBold,
    fontSize: RFValue(13),
    lineHeight: normalize(24),
    color: appColor.red,
    top: "50%",
    transform: [{ translateY: -normalize(25) }],
  },

  verifiedText: {
    position: "absolute",
    right: normalize(20),
    fontFamily: Fonts.SemiBold,
    fontSize: RFValue(13),
    lineHeight: normalize(21),
    color: appColor.green,
    top: "50%",
    transform: [{ translateY: -normalize(22) }],
  },

  textError: {
    color: appColor.InputError,
    fontSize: RFValue(13),
    fontFamily: Fonts.Regular,
    marginTop: normalize(10),
  },
  innerContainer: {
    alignContent: "center",
    flexDirection: "row",
  },
  emailInputMargin: {
    marginBottom: normalize(20),
    width: WINDOW_WIDTH / 1.22,
    height: normalize(52),
  },
  textErrorStyle: {
    marginBottom: normalize(10),
    marginRight: normalize(50),
  },
  icon: {
    width: normalize(32),
    height: normalize(32),
  },
  hitslop: {
    height: normalize(52),
    top: normalize(30),
    bottom: normalize(30),
    left: normalize(80),
    right: normalize(60),
    backgroundColor: appColor.red,
    overflow: "hidden",
    overlayColor: "white",
  },
});
