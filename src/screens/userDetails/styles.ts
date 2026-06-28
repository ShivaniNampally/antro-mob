import { StyleSheet } from "react-native";
import { WINDOW_HEIGHT, WINDOW_WIDTH, normalize } from "../../utils/normalize";
import { appColor } from "../../constants/colors";
import Fonts from "../../constants/fonts";
import { RFValue } from "react-native-responsive-fontsize";

export const styles = StyleSheet.create({
  safeAreaMain: {
    flex: 1,
    paddingHorizontal: normalize(20),
    backgroundColor: appColor.bgColor,
  },
  imageWrapper: {
    height: WINDOW_HEIGHT * 0.15,
    width: WINDOW_HEIGHT * 0.15,
    position: "relative",
    justifyContent: "center",
    alignItems: "center",
  },
  container: { paddingHorizontal: normalize(12) },
  headerSection: { alignSelf: "center" },
  imageIcon: {
    backgroundColor: "white",
    padding: normalize(22),
    borderRadius: normalize(50),
  },
  outlineStyle: {
    borderRadius: normalize(16),
    backgroundColor: appColor.skeletonGray,
  },
  emailInputMgn: {
    borderRadius: normalize(16),
    height: normalize(52),
  },
  spacer: { height: normalize(20) },
  inputStyle: {
    fontSize: RFValue(13),
    lineHeight: normalize(19),
  },
  containerStyle: { width: "100%", height: normalize(50) },
  phoneContainerStyle: {
    width: "100%",
    height: normalize(50),
    marginTop: normalize(6),
  },
  emailAvailableText: { color: appColor.red, paddingBottom: normalize(12) },
  errorText: { color: appColor.red },
  contentStyle: {
    height: normalize(80),
  },
  input: { marginTop: normalize(8), height: normalize(50) },
  space: { height: normalize(16) },
  marginTop: {
    alignSelf: "center",
    marginTop: normalize(30),
    marginBottom: normalize(35),
  },
  marginRightSvg: {
    marginRight: normalize(8),
  },
  btn: {
    fontSize: WINDOW_HEIGHT / 54,
  },
  profileImage: {
    height: WINDOW_HEIGHT * 0.15,
    width: WINDOW_HEIGHT * 0.15,
    borderRadius: (WINDOW_HEIGHT * 0.15) / 2,
  },
  profileErrorLabel: {
    paddingTop: normalize(8),
    marginLeft: normalize(5),
    color: appColor.red,
  },
  codeStyle: {
    fontSize: RFValue(14),
    lineHeight: normalize(20),
    fontFamily: Fonts.Medium,
  },
  phoneNumberInputContainer: {
    borderWidth: 1,
    borderRadius: normalize(8),
    height: normalize(45),
    borderColor: appColor.btnBorder,
    width: "100%",
  },
  textInput: {
    color: appColor.black,
    height: normalize(48),
    fontSize: RFValue(14),
    lineHeight: normalize(20),
  },
  textContainer: {
    backgroundColor: appColor.white,
    borderLeftWidth: 2,
    borderLeftColor: appColor.btnBorder,
    borderTopRightRadius: normalize(8),
    borderBottomRightRadius: normalize(8),
  },
  phoneInput: {
    width: "100%",
  },
  phoneVerifyContainer: {
    height: normalize(260),
    backgroundColor: appColor.white,
    borderRadius: normalize(8),
    marginBottom: normalize(20),
  },
  phoneVerifyTextContainer: {
    marginHorizontal: normalize(8),
    marginVertical: normalize(24),
  },
  otpVerifyText: {
    fontFamily: Fonts.Medium,
    fontSize: RFValue(12),
    lineHeight: normalize(17),
    marginBottom: normalize(16),
  },
  otpInput: {
    height: normalize(50),
    width: normalize(50),
    padding: normalize(0),
    fontSize: RFValue(20),
    fontFamily: Fonts.SemiBold,
    lineHeight: normalize(27),
  },
  resend: {
    display: "flex",
    flexDirection: "row",
    textAlign: "center",
    marginBottom: normalize(16),
    marginTop: normalize(13),
  },
  receiveStyle: {
    color: appColor.SkyDark,
    fontFamily: Fonts.Medium,
    lineHeight: normalize(21),
    fontSize: RFValue(12),
    marginRight: normalize(5),
    marginLeft: normalize(7),
  },
  resendLink: {
    color: appColor.primary,
    fontFamily: Fonts.Medium,
    fontStyle: "normal",
    justifyContent: "center",
    lineHeight: normalize(21),
    fontSize: RFValue(14),
  },
  continueButton: {
    width: WINDOW_WIDTH / 1.3,
    alignSelf: "center",
  },
  continueButtonMain: {
    width: WINDOW_WIDTH / 1.25,
    alignItems: "center",
    alignSelf: "center",
  },
  modalView: {
    backgroundColor: appColor.white,
    width: "100%",
    height: "50%",
    justifyContent: "center",
    alignItems: "center",
    borderRadius: normalize(8),
    padding: normalize(12),
  },
  closeIcon: {
    position: "absolute",
    top: normalize(15),
    right: normalize(15),
  },
  submitBtn: {
    width: "100%",
    borderRadius: normalize(8),
    paddingHorizontal: normalize(15),
    alignSelf: "center",
  },
  successMsg: {
    paddingTop: normalize(30),
    fontFamily: Fonts.Bold,
    fontSize: RFValue(16),
    lineHeight: normalize(20),
    color: appColor.black,
    textAlign: "center",
  },
  modalChild: {
    backgroundColor: appColor.bgColor,
    borderRadius: normalize(16),
    width: "100%",
    padding: normalize(16),
    alignItems: "center",
  },
  modalSubview: {
    width: "95%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  modalTitle: {
    fontFamily: Fonts.SemiBold,
    fontSize: RFValue(16),
    lineHeight: normalize(22),
    textAlign: "left",
    color: appColor.black,
    width: "80%",
  },
  modalItems: {
    fontFamily: Fonts.SemiBold,
    fontSize: RFValue(12),
    lineHeight: normalize(22),
    textAlign: "left",
    color: appColor.black,
    paddingTop: normalize(6),
  },
  labelsView: {
    alignItems: "flex-start",
    paddingHorizontal: normalize(16),
    marginTop: normalize(8),
    marginBottom: normalize(12),
  },
  errorIcon: {
    width: normalize(150),
    height: normalize(150),
    marginBottom: normalize(18),
    alignSelf: "center",
  },
  successIcon: {
    marginRight: normalize(12),
  },
  camIcon: {
    position: "absolute",
    alignSelf: "flex-end",
    right: "-12%",
    top: "55%",
  },

  bottomSheetMainView: {
    width: "100%",
    elevation: normalize(10),
    shadowColor: appColor.smoke_white,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  bottomSheetRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  bottomSheetText: {
    fontFamily: Fonts.SemiBold,
    fontSize: RFValue(16),
    lineHeight: normalize(20),
    marginLeft: normalize(20),
    paddingVertical: normalize(20),
  },
  bottomText: {
    fontFamily: Fonts.SemiBold,
    fontSize: RFValue(14),
    lineHeight: normalize(20),
    marginLeft: normalize(20),
    paddingBottom: normalize(21),
  },
  passwordContainer: {
    flexDirection: "row",
  },
  red: { color: appColor.red },
});
