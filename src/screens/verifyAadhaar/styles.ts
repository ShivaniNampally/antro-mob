import { StyleSheet } from "react-native";
import { WINDOW_WIDTH, normalize } from "../../utils/normalize";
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
  resendText: {
    color: appColor.primary,
    textAlign: "center",
    fontSize: RFValue(13),
    lineHeight: normalize(17),
    fontFamily: Fonts.SemiBold,
    paddingVertical: normalize(10),
  },
  disabledResendText: {
    color: appColor.disableaGrey,
  },
  button: { width: WINDOW_WIDTH / 1.3, alignSelf: "center" },
  phoneVerifyTextContainer: {
    width: WINDOW_WIDTH / 1.1,
    marginHorizontal: normalize(8),
    marginTop: normalize(30),
    marginBottom: normalize(30),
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
    lineHeight: normalize(20),
    fontSize: RFValue(16),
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
    fontSize: RFValue(20),
    lineHeight: normalize(24),
    color: appColor.darkLabel,
    fontFamily: Fonts.Bold,
  },
  subtitle: {
    fontSize: RFValue(12),
    lineHeight: normalize(18),
    color: appColor.secondaryLabel,
    paddingTop: normalize(20),
    fontFamily: Fonts.Medium,
    textAlign: "center",
  },
  otpNotReceived: {
    fontSize: RFValue(11),
    lineHeight: normalize(17),
    color: appColor.secondaryLabel,
    textAlign: "center",
    fontFamily: Fonts.Regular,
    paddingBottom: normalize(10),
  },
  bottomContainer: {
    bottom: normalize(8),
  },
  bottomParagraphContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: normalize(10),
  },
  bottomParagraph: {
    fontSize: RFValue(11),
    lineHeight: normalize(20),
    color: appColor.secondaryLabel,
    textAlign: "center",
    fontFamily: Fonts.Regular,
  },
  serviceProviderName: {
    fontSize: RFValue(11),
    lineHeight: normalize(20),
    fontFamily: Fonts.SemiBold,
    color: appColor.dark_primary,
  },
  iconStyle: {
    marginRight: normalize(5),
    marginBottom: normalize(18),
  },
});
