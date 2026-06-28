import { StyleSheet } from "react-native";
import { RFValue } from "react-native-responsive-fontsize";

import { normalize } from "../../utils/normalize";
import { appColor } from "../../constants/colors";
import Fonts from "../../constants/fonts";

export default StyleSheet.create({
  button: {
    paddingHorizontal: normalize(15),
    paddingVertical: normalize(12),
    marginVertical: normalize(12),
    justifyContent: "center",
    alignItems: "center",
    borderRadius: normalize(16),
    height: normalize(52),
    width: "100%",
  },iconView:{ marginRight: normalize(8) },
  disabled: {
    backgroundColor: appColor.disableaGrey,
    opacity: 0.8,
    shadowColor: appColor.smoke_white,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: normalize(8),
  },
  text: {
    fontSize: RFValue(14.5),
    lineHeight: normalize(19),
    textAlign: "center",
    fontFamily: Fonts.SemiBold,
    color: appColor.white,
  },
  disableText: {
    fontSize: RFValue(14.5),
    lineHeight: normalize(19),
    textAlign: "center",
    fontFamily: Fonts.SemiBold,
    color: appColor.white,
    paddingTop: 0,
  },
  secondaryText: {
    fontSize: RFValue(14.5),
    lineHeight: normalize(19),
    textAlign: "center",
    fontFamily: Fonts.SemiBold,
    color: appColor.dark_primary,
  },
  secondary: {
    borderWidth: 0.5,
    borderColor: appColor.primary_new,
    backgroundColor: appColor.white,
    shadowColor: appColor.smoke_white,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: normalize(8),
  },
});
