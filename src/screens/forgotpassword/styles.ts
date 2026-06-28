import { StyleSheet } from "react-native";
import { WINDOW_WIDTH, normalize } from "../../utils/normalize";
import { appColor } from "../../constants/colors";
import { RFValue } from "react-native-responsive-fontsize";
import Fonts from "../../constants/fonts";

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: normalize(5),
    backgroundColor: appColor.bgColor,
  },
  content: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: normalize(20),
    paddingBottom: normalize(30),
  },
  title: {
    fontSize: RFValue(22),
    lineHeight: normalize(30),
    color: appColor.darkLabel,
    fontFamily: Fonts.Bold,
  },
  subTitle: {
    fontSize: RFValue(10),
    lineHeight: normalize(18.2),
    fontFamily: Fonts.SemiBold,
    color: appColor.secondaryLabel,
    paddingTop: normalize(20),
    textAlign: "center",
  },
  emailContainer: { paddingTop: normalize(30), padding: normalize(10) },
  emailInput: {
    borderRadius: normalize(16),
    width: WINDOW_WIDTH / 1.2,
  },
  emailInputMargin: {
    borderRadius: normalize(16),
    height: normalize(52),
  },
  rememberContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: normalize(20),
  },
  rememberText: {
    fontSize: RFValue(11),
    fontFamily: Fonts.SemiBold,
    color: appColor.secondaryLabel,
    lineHeight: normalize(20),
  },
  loginText: {
    fontSize: RFValue(11),
    fontFamily: Fonts.SemiBold,
    color: appColor.primary_new,
    marginLeft: normalize(10),
    lineHeight: normalize(20),
  },
});
