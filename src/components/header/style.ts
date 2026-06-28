import { StyleSheet } from "react-native";
import { appColor } from "../../constants/colors";
import { normalize } from "../../utils/normalize";
import Fonts from "../../constants/fonts";
import { RFValue } from "react-native-responsive-fontsize";
export default StyleSheet.create({
  container: {
    height: normalize(61),
    alignItems: "center",
    justifyContent: "space-between",
    flexDirection: "row",
    paddingLeft: normalize(16),
    paddingRight: normalize(18.5),
    paddingTop: normalize(26),
    paddingBottom: normalize(18),
  },
  headerLeft: {
    flex: 0.8,
  },
  backArrowContainer: {
    flex: 0.15,
    justifyContent: "center",
    marginTop: normalize(5),
  },
  headerContent: {
    paddingLeft: normalize(10),
    flexDirection: "row",
    alignItems: "center",
  },
  screenNameContainer: {
    flex: 1,
    justifyContent: "center",
  },
  screenName: {
    color: appColor.black,
    fontSize: RFValue(16),
    lineHeight: normalize(22),
    fontFamily: Fonts.Bold,
    textAlign: "center",
    paddingLeft: normalize(25),
  },
  rtlText: {
    paddingLeft: normalize(0),
    paddingRight: normalize(30),
  },
  backArrowIcon: {
    width: normalize(45),
    height: normalize(45),
    borderRadius: normalize(22.5),
    alignItems: "center",
    justifyContent: "center",
    paddingRight: normalize(10),
  },
});
