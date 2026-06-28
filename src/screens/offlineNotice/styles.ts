import { StyleSheet } from "react-native";
import { normalize } from "../../utils/normalize";
import Fonts from "../../constants/fonts";
import { appColor } from "../../constants/colors";

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: appColor.bgColor,
  },
  offlineContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  offlineText: {
    color: appColor.black,
    textAlign: "center",
    lineHeight: normalize(26),
    fontSize: normalize(20),
    fontFamily: Fonts.SemiBold,
  },
  label: {
    color: appColor.black,
    textAlign: "center",
    lineHeight: normalize(24),
    fontSize: normalize(15),
    fontFamily: Fonts.SemiBold,
    paddingTop: normalize(25),
    width: "70%",
  },
  img: {
    marginBottom: normalize(35)
  }
});
