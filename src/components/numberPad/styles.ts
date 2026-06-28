import { Dimensions, StyleSheet } from "react-native";
import { appColor } from "../../constants/colors";
import { normalize } from "../../utils/normalize";
import { RFValue } from "react-native-responsive-fontsize";
import Fonts from "../../constants/fonts";

const { width } = Dimensions.get("window");

export const styles = StyleSheet.create({
  keypad: {
    width: width * 0.7,
    marginTop: normalize(30),
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: normalize(25),
  },
  key: {
    justifyContent: "center",
    alignItems: "center",
    width: normalize(60),
    height: normalize(60),
    borderRadius: normalize(30),
  },
  keyText: {
    color: appColor.white,
    fontSize: RFValue(24),
    lineHeight: normalize(30),
    fontFamily: Fonts.SemiBold,
  },
});
