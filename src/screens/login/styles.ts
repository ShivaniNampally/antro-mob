import { StyleSheet } from "react-native";
import { WINDOW_HEIGHT, WINDOW_WIDTH, normalize } from "../../utils/normalize";
import Fonts from "../../constants/fonts";
import { appColor } from "../../constants/colors";
import { RFValue } from "react-native-responsive-fontsize";

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: normalize(5),
    backgroundColor: appColor.bgColor,
  },
  modalContainer: {
    flex: 1,
    justifyContent: "flex-end",
    alignItems: "center",
    backgroundColor: appColor.semiTransparent,
  },
  modalContent: {
    width: "100%",
    paddingHorizontal: normalize(20),
    backgroundColor: appColor.bgColor,
    borderRadius: normalize(10),
    alignItems: "center",
    paddingTop: normalize(40),
    paddingBottom: normalize(20),
  },
  modalTitle: {
    fontSize: RFValue(18),
    lineHeight: normalize(26),
    color: appColor.DarkBlack,
    fontFamily: Fonts.SemiBold,
    paddingVertical: normalize(15),
    textAlign: "center",
  },
  modalSubTitle: {
    fontSize: RFValue(14),
    lineHeight: normalize(22),
    color: appColor.secondaryLabel,
    fontFamily: Fonts.Regular,
    textAlign: "center",
    paddingBottom: normalize(20),
  },
  marginTop: {
    marginTop: normalize(35),
    paddingHorizontal: normalize(20),
  },
  flex: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: normalize(20),
    paddingBottom: normalize(50),
  },
  btn: {
    fontSize: WINDOW_HEIGHT / 54,
  },
  emailInputMargin: {
    borderRadius: normalize(16),
    height: normalize(52),
  },
  emailInputMgn: {
    borderRadius: normalize(16),
    height: normalize(52),
  },
  textErrorStyle: {
    marginBottom: normalize(10),
    marginRight: normalize(50),
  },
  signup: {
    height: normalize(52),
    backgroundColor: appColor.buttonColor,
    alignItems: "center",
    justifyContent: "center",
    marginTop: normalize(16),
    shadowColor: appColor.smoke_white,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.35,
    shadowRadius: 4.84,
    elevation: normalize(12),
    borderRadius: normalize(12),
  },
  signupLabel: {
    fontSize: RFValue(18),
    lineHeight: normalize(24),
    textAlign: "center",
    fontFamily: Fonts.SemiBold,
    color: appColor.white,
  },
  scroll: {
    marginTop: normalize(30),
    justifyContent: "center",
    paddingHorizontal: normalize(20),
  },
  secondaryLabel: {
    fontSize: RFValue(14),
    lineHeight: normalize(18.2),
    fontFamily: Fonts.SemiBold,
    color: appColor.secondaryLabel,
    paddingTop: normalize(8),
    textAlign: "center",
  },
  dividerView: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "center",
    justifyContent: "center",
    marginVertical: normalize(16),
  },
  divSection: {
    height: 0.6,
    width: "32%",
    backgroundColor: appColor.secondaryLabel,
  },
  ORLabel: {
    fontSize: RFValue(15),
    lineHeight: normalize(18),
    textAlign: "center",
    fontFamily: Fonts.SemiBold,
    color: appColor.secondaryLabel,
    paddingHorizontal: normalize(20),
  },
  inputTop: {
    marginTop: normalize(24),
  },
  txtTitle: {
    fontSize: RFValue(25),
    lineHeight: normalize(30),
    color: appColor.darkLabel,
    fontFamily: Fonts.Bold,
    textAlign: "center",
  },
  emailInput: {
    borderRadius: normalize(16),
    width: WINDOW_WIDTH / 1.2,
  },
  errorMessage: {
    color: appColor.red,
    textAlign: "center",
    fontSize: RFValue(10),
  },
  inputRowContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: normalize(20),
  },
  iconWrapper: {
    justifyContent: "center",
    alignItems: "center",
    height: normalize(52),
    position: "absolute",
    right: normalize(12),
    top: normalize(5),
  },
});
