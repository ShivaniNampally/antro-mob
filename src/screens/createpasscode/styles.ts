import { RFValue } from "react-native-responsive-fontsize";
import { normalize } from "../../utils/normalize";
import { Dimensions, StyleSheet } from "react-native";
import { appColor } from "../../constants/colors";
import Fonts from "../../constants/fonts";
const { width } = Dimensions.get("window");
export const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: appColor.DarkBlack,
  },
  closeIcon: {
    position: "absolute",
    top: normalize(40),
    right: normalize(20),
  },
  title: {
    fontSize: RFValue(18),
    color: appColor.white,
    fontFamily: Fonts.Bold,
    lineHeight: normalize(22),
    paddingBottom: normalize(30),
  },
  error: {
    color: appColor.red,
    paddingBottom: normalize(30),
    textAlign: "center",
    fontFamily: Fonts.Regular,
    lineHeight: normalize(16),
    fontSize: RFValue(12),
  },
  dotsContainer: {
    flexDirection: "row",
    marginBottom: normalize(40),
  },
  dot: {
    width: normalize(10),
    height: normalize(10),
    borderRadius: normalize(5),
    backgroundColor: appColor.white,
    marginHorizontal: normalize(8),
  },
  keypad: {
    width: width * 0.8,
    marginTop: normalize(30),
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: normalize(25),
  },
  key: {
    width: normalize(60),
    height: normalize(60),
    justifyContent: "center",
    alignItems: "center",
    borderRadius: normalize(30),
  },

  keyText: {
    fontSize: RFValue(24),
    color: appColor.white,
    fontFamily: Fonts.SemiBold,
    lineHeight: normalize(30),
  },
});
