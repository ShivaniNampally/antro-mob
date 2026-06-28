import { StyleSheet } from "react-native";
import { normalize, WINDOW_HEIGHT, WINDOW_WIDTH } from "../../utils/normalize";
import { appColor } from "../../constants/colors";
import Fonts from "../../constants/fonts";
import { RFValue } from "react-native-responsive-fontsize";

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: normalize(16),
    backgroundColor: appColor.bgColor,
  },
  innerContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: normalize(25),
  },
  phoneVerifyContainer: {
    height: normalize(248),
    borderRadius: normalize(8),
  },
  phoneVerifyTextContainer: {
    marginHorizontal: normalize(8),
    marginVertical: normalize(24),
  },
  otpVerifyText: {
    fontFamily: Fonts.Medium,
    fontSize: RFValue(14),
    lineHeight: normalize(17),
    marginBottom: normalize(16),
  },
  otpInput: {
    height: normalize(50),
    width: normalize(50),
    padding: normalize(0),
    fontSize: RFValue(20),
    lineHeight: normalize(26),
    fontFamily: Fonts.SemiBold,
  },
  resend: {
    display: "flex",
    flexDirection: "row",
    textAlign: "center",
    marginBottom: normalize(16),
    marginTop: normalize(13),
  },
  receiveStyle: {
    color: appColor.grey,
    fontFamily: Fonts.Medium,
    lineHeight: normalize(20),
    fontSize: RFValue(13),
    marginRight: normalize(5),
    marginLeft: normalize(7),
  },
  resendLink: {
    color: appColor.primary,
    fontFamily: Fonts.Medium,
    fontStyle: "normal",
    justifyContent: "center",
    lineHeight: normalize(21),
    fontSize: RFValue(15),
  },
  continueButton: { width: normalize(296) },
  txtTitle: {
    fontSize: RFValue(25),
    lineHeight: normalize(30),
    color: appColor.darkLabel,
    paddingTop: WINDOW_HEIGHT / 19,
    fontFamily: Fonts.Bold,
    textAlign: "center",
  },
  subtitle: {
    fontSize: RFValue(14),
    lineHeight: normalize(20),
    color: appColor.secondaryLabel,
    paddingTop: normalize(40),
    fontFamily: Fonts.Medium,
    textAlign: "center",
  },
  button: { width: WINDOW_WIDTH / 1.25 }
});
