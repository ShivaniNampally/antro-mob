import { StyleSheet } from "react-native";
import { WINDOW_HEIGHT, WINDOW_WIDTH, normalize } from "../../utils/normalize";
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
    borderRadius: normalize(8),
  },
  button: { width: WINDOW_WIDTH / 1.25 ,alignSelf:"center"},
  phoneVerifyTextContainer: {
    width: WINDOW_WIDTH / 1.26,
    marginHorizontal: normalize(8),
    marginTop: normalize(25),
  },
  otpVerifyText: {
    fontFamily: Fonts.Medium,
    fontSize: RFValue(13),
    lineHeight: normalize(17),
    marginBottom: normalize(16),
  },
  otpInput: {
    height: normalize(50),
    width: normalize(50),
    padding: normalize(0),
    fontSize: RFValue(20),
    lineHeight: normalize(27),
  },
  resend: {
    alignSelf: "center",
    alignItems: "center",
    justifyContent: "center",
    marginTop: normalize(28),
  },
  receiveStyle: {
    color: appColor.secondaryLabel,
    fontFamily: Fonts.Medium,
    fontSize: RFValue(13),
    lineHeight: normalize(20),
  },
  resendLink: {
    color: appColor.primary_new,
    fontFamily: Fonts.Bold,
    lineHeight: normalize(20),
    fontSize: RFValue(16),
    paddingTop: normalize(12),
  },
  disabledResendLink: {
    color: appColor.disableaGrey,
  },
  continueButton: { width: normalize(296) },
  btnView: {
    position: "absolute",
    bottom: normalize(30),
    left: 0,
    right: 0,
    paddingHorizontal: normalize(20),
  },
  txtTitle: {
    fontSize: RFValue(25),
    lineHeight: normalize(30),
    color: appColor.darkLabel,
    paddingTop: WINDOW_HEIGHT / 19,
    fontFamily: Fonts.Bold,
    textAlign: "center",
  },
  subtitle: {
    fontSize: RFValue(13),
    lineHeight: normalize(20),
    color: appColor.secondaryLabel,
    paddingTop: normalize(40),
    fontFamily: Fonts.Medium,
    textAlign: "center",
  },
});
