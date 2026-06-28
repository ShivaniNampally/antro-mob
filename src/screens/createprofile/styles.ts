import { StyleSheet } from "react-native";
import { WINDOW_HEIGHT, WINDOW_WIDTH, normalize } from "../../utils/normalize";
import { appColor } from "../../constants/colors";
import Fonts from "../../constants/fonts";
import { RFValue } from "react-native-responsive-fontsize";

export const styles = StyleSheet.create({
  safeAreaMain: {
    flex: 1,
    backgroundColor: appColor.bgColor,
  },
  container: { paddingHorizontal: normalize(30) },
  emailContainerStyle: { width: "100%" },
  scrollView: { marginBottom: normalize(10) },
  headerContainer: { paddingTop: normalize(10), alignSelf: "center" },
  outlineStyle: { borderRadius: normalize(16) },
  subContainer: { height: normalize(25) },
  aboutOutlineStyle: {
    borderRadius: normalize(16),
    height: normalize(80),
  },
  label: {
    color: appColor.red,
    paddingLeft: normalize(16),
    paddingBottom: normalize(10),
  },
  dropdown: {
    height: normalize(50),
    borderColor: appColor.disableaGrey,
    borderWidth: 0.6,
    borderRadius: normalize(10),
    paddingHorizontal: normalize(10),
    backgroundColor: appColor.white,
    marginVertical: normalize(10),
  },
  dropdownContainer: {
    marginBottom: normalize(10),
    borderRadius: normalize(10),
  },
  selectedTextStyle: {
    color: appColor.black,
    fontSize: RFValue(14),
    paddingLeft: normalize(10),
  },
  leftAlignText: {
    textAlign: "left",
    paddingRight: normalize(10),
  },

  dropDownIcon: {
    position: "absolute",
    transform: [{ scaleX: -1 }],
  },
  inputSearchStyle: {
    height: 40,
    fontSize: RFValue(12),
    lineHeight: normalize(18),
    fontFamily: Fonts.Regular,
    textAlign: "left",
  },

  itemTextStyle: {
    color: appColor.black,
    fontSize: RFValue(12),
  },
  errorText: { color: appColor.red },
  imageIcon: {
    backgroundColor: appColor.white,
    padding: normalize(22),
    borderRadius: normalize(50),
  },
  errorIcon: {
    width: normalize(120),
    height: normalize(120),
  },

  center: { alignSelf: "center" },
  marginTop: {
    marginTop: normalize(10),
    borderRadius: normalize(12),
    width: "100%",
  },
  imageView: {
    marginTop: normalize(10),
    borderRadius: normalize(12),
    width: WINDOW_HEIGHT * 0.15,
    alignSelf: "center",
    marginBottom: normalize(16),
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
    alignSelf: "center",
    marginVertical: normalize(12),
  },
  camIcon: {
    position: "absolute",
    alignSelf: "flex-end",
    right: "-13%",
    top: "59%",
  },
  profileErrorLabel: {
    paddingTop: normalize(8),
    marginLeft: normalize(5),
    color: appColor.red,
  },
  codeStyle: {
    fontSize: RFValue(13),
    lineHeight: normalize(18),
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
    fontSize: RFValue(13),
    lineHeight: normalize(18),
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
  phoneContainerStyle: { width: "100%", marginTop: normalize(8) },
  phoneVerifyContainer: {
    height: normalize(260),
    backgroundColor: appColor.white,
    borderRadius: normalize(16),
    marginBottom: normalize(16),
  },
  phoneVerifyTextContainer: {
    marginHorizontal: normalize(8),
    marginVertical: normalize(24),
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
    lineHeight: normalize(25),
    fontFamily: Fonts.Medium,
  },
  resend: {
    display: "flex",
    flexDirection: "row",
    textAlign: "center",
    marginBottom: normalize(16),
    marginTop: normalize(13),
  },
  aliasInput: {
    height: normalize(52),
    lineHeight: normalize(22),
  },
  aboutInput: {
    marginBottom: normalize(20),
    height: normalize(80),
  },
  aboutMargin: {
    marginTop: normalize(20),
  },
  contentStyle: {
    textAlignVertical: "center",
  },
  receiveStyle: {
    color: appColor.SkyDark,
    fontFamily: Fonts.Medium,
    lineHeight: normalize(20),
    fontSize: RFValue(13),
    marginRight: normalize(5),
    marginLeft: normalize(7),
  },
  resendLink: {
    color: appColor.primary_new,
    fontFamily: Fonts.SemiBold,
    justifyContent: "center",
    lineHeight: normalize(21),
    fontSize: RFValue(15),
  },
  continueButton: { width: WINDOW_WIDTH / 1.3, alignSelf: "center" },
  continueButtonMain: { width: WINDOW_WIDTH / 1.05 },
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
    fontSize: RFValue(18),
    lineHeight: normalize(22),
    color: appColor.black,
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
    fontSize: RFValue(18),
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
  errorList: {
    alignItems: "flex-start",
    marginTop: normalize(20),
    marginBottom: normalize(10),
    paddingLeft: normalize(12),
    paddingRight: normalize(16),
  },
  nextButton: {
    marginTop: normalize(26),
  },
  successIcon: {
    width: normalize(200),
    height: normalize(200),
    marginRight: normalize(12),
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
  red: { color: appColor.red },
});
