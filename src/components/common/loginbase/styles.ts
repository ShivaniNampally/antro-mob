import { StyleSheet } from "react-native";
import { RFValue } from "react-native-responsive-fontsize";

import { WINDOW_HEIGHT, normalize } from "../../../utils/normalize";
import Fonts from "../../../constants/fonts";
import { appColor } from "../../../constants/colors";

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: normalize(16),
  },
  backIcon: { marginTop: normalize(16) },
  rotatedBackIcon: {
    transform: [{ rotate: "180deg" }],
  },
  txtTitle: {
    fontSize: RFValue(25),
    lineHeight: normalize(30),
    color: appColor.darkLabel,
    marginTop: WINDOW_HEIGHT / 19,
    fontFamily: Fonts.Bold,
    textAlign: "center",
  },
});
