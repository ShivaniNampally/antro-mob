import { StyleSheet } from "react-native";
import { normalize } from "../../utils/normalize";
import Fonts from "../../constants/fonts";
import { appColor } from "../../constants/colors";

export const styles = StyleSheet.create({
  titleText: {
    color: appColor.black,
    fontSize: normalize(14),
    lineHeight: normalize(21),
    fontFamily: Fonts.SemiBold,
    height: normalize(50),
    textAlign: "center",
  },
  offlineContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: appColor.white,
    paddingHorizontal: normalize(16),
  },
  offlineText: {
    color: appColor.black,
    textAlign: "center",
    lineHeight: normalize(24),
    fontSize: normalize(14),
    fontFamily: Fonts.Regular,
    height: normalize(100),
  },
  subtitle: {
    color: "#8E8E8D",
    fontFamily: Fonts.Medium,
    fontSize: normalize(12),
    lineHeight: normalize(18),
    height: normalize(50),
    textAlign: "center",
  },
  icon: {
    marginBottom: normalize(16),
  },
});
