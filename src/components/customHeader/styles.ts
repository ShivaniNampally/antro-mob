import { StyleSheet } from "react-native";
import { RFValue } from "react-native-responsive-fontsize";
import { appColor } from "../../constants/colors";
import { normalize } from "../../utils/normalize";
import Fonts from "../../constants/fonts";

export const styles = StyleSheet.create({
  headerContainer: {
    flexDirection: "row",
    alignItems: "center",
    padding: normalize(16),
    backgroundColor: appColor.white,
    shadowColor: appColor.black,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: normalize(4),
    elevation: normalize(5),
  },
  backButton: {
    marginRight: normalize(5),
    marginLeft: normalize(5),
    padding: normalize(10),
  },
  imageContainer: {
    marginRight: normalize(8),
  },
  profileImage: {
    width: normalize(40),
    height: normalize(40),
    borderRadius: normalize(20),
  },
  groupName: {
    fontSize: RFValue(14),
    color: appColor.black,
    width: "50%",
    lineHeight: normalize(22),
    fontFamily: Fonts.SemiBold,
  },
  optionsButton: {
    marginLeft: normalize(16),
  },
  iconsContainer: {
    flexDirection: "row",
    justifyContent: "flex-end",
    padding: normalize(10),
    marginLeft: "auto",
  },
  iconSpacing: {
    marginLeft: normalize(30),
    paddingLeft: normalize(20),
  },
  members: {
    fontSize: RFValue(10),
    color: appColor.greyText,
    width: "50%",
    lineHeight: normalize(18),
    fontFamily: Fonts.Regular,
  },
  row: { flexDirection: "row" },
  flexColumn: {
    flexDirection: "column",
  },
});
