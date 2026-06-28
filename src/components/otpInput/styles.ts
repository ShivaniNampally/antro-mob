import { StyleSheet } from "react-native";
import { normalize } from "../../utils/normalize";
import Fonts from "../../constants/fonts";
import { appColor } from "../../constants/colors";
import { RFValue } from "react-native-responsive-fontsize";

export const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  textInput: {
    height: normalize(65),
    width: "21%",
    borderWidth: 1,
    borderColor: appColor.buttonColor,
    margin: normalize(5),
    textAlign: "center",
    fontSize: RFValue(25),
    lineHeight: normalize(31),
    color: appColor.black,
    fontFamily: Fonts.Regular,
    borderRadius: normalize(9),
    backgroundColor: appColor.white,
  },
});
