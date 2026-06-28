import { StyleSheet } from "react-native";
import { RFValue } from "react-native-responsive-fontsize";
import { appColor } from "../../../../constants/colors";
import { normalize } from "../../../../utils/normalize";
import Fonts from "../../../../constants/fonts";

export const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: appColor.TransparentBlack,
  },
  modalContainer: {
    padding: normalize(20),
    width: normalize(300),
  },
  textWrapper: {
    marginTop: normalize(30),
    width: "100%",
    overflow: "hidden",
  },

  scrollText: {
    fontSize: RFValue(16),
    fontFamily: Fonts.SemiBold,
    lineHeight: normalize(22),
    color: appColor.white,
  },
});
