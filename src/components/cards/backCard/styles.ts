import { Platform, StyleSheet } from "react-native";
import { normalize } from "../../../utils/normalize";
import Fonts from "../../../constants/fonts";
import { RFValue } from "react-native-responsive-fontsize";
import { appColor } from "../../../constants/colors";

const styles = StyleSheet.create({
  profileCard: {
    height: normalize(230),
    marginHorizontal: normalize(20),
    alignSelf: "center",
    borderRadius: normalize(10),
    overflow: "hidden",
    marginBottom: normalize(17),
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    padding: normalize(10),
  },
  headerLeft: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-start",
    paddingStart: normalize(20),
  },
  headerRight: {
    flex: 0.5,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    paddingEnd: normalize(10),
  },
  userName: {
    fontFamily: Fonts.SemiBold,
    fontSize: RFValue(16),
    lineHeight: normalize(20),
    color: appColor.white,
  },
  profileCardBack: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: appColor.smoke_white,
    height: normalize(165),
    borderRadius: normalize(14),
    marginHorizontal: normalize(15),
    marginBottom: normalize(18),
  },
  qrView: {
    flex: 2,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
});

export default styles;
