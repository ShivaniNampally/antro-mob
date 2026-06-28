import { StyleSheet } from "react-native";
import { normalize } from "../../utils/normalize";
import { appColor } from "../../constants/colors";
import { RFValue } from "react-native-responsive-fontsize";

export const styles = StyleSheet.create({
  input: {
    fontSize: RFValue(13),
    lineHeight: normalize(19),
    paddingTop: normalize(12),
    paddingBottom: normalize(12),
    paddingLeft: normalize(12),
    backgroundColor: appColor.white,
    shadowColor: appColor.smoke_white,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.35,
    shadowRadius: 4.84,
    elevation: normalize(12),
  },
  formControl: { alignSelf: "center" },
});
