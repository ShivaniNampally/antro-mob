import { StyleSheet } from "react-native";
import { normalize } from "../../utils/normalize";
import Fonts from "../../constants/fonts";
import { RFValue } from "react-native-responsive-fontsize";
import { appColor } from "../../constants/colors";

export const styles = StyleSheet.create({
  postButton: {
    width: normalize(26),
    height: normalize(30),
    justifyContent: "center",
    alignItems: "center",
    marginLeft: normalize(10),
  },
  postBtnText: {
    fontFamily: Fonts.Medium,
    color: appColor.white,
    fontSize: RFValue(12),
    lineHeight: normalize(18),
    letterSpacing: normalize(0.2),
  },
  buttonStyle: { marginLeft: normalize(5) },
});
