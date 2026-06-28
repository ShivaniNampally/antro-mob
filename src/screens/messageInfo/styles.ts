import { StyleSheet } from "react-native";
import { appColor } from "../../constants/colors";
import { normalize } from "../../utils/normalize";
import { RFValue } from "react-native-responsive-fontsize";
import { Fonts } from "../../constants/fonts";

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: appColor.bgColor,
    padding: normalize(10),
  },
  titleStyle: { alignSelf: "flex-start" },
  messageContainer: {
    marginTop: normalize(20),
    backgroundColor: appColor.darkBlue,
    padding: normalize(5),
    borderRadius: normalize(10),
    alignSelf: "flex-end",
    marginBottom: normalize(50),
    alignItems: "center",
    elevation: 2,
    marginLeft: normalize(30),
  },
  messageText: {
    fontSize: RFValue(16),
    fontFamily: Fonts.SemiBold,
    color: appColor.black,
    lineHeight: normalize(20),
    padding: normalize(10),
  },
  timestamp: {
    fontSize: RFValue(10),
    lineHeight: normalize(20),
    fontFamily: Fonts.Regular,
    color: appColor.secondaryLabel,
    alignSelf: "flex-end",
  },
  tickIcon: {
    width: normalize(16),
    height: normalize(16),
    marginLeft: normalize(10),
    alignSelf: "flex-end",
  },
  whiteContainer: {
    backgroundColor: appColor.white,
    borderRadius: normalize(10),
  },
  section: {
    marginVertical: normalize(15),
  },
  marginAfterSection: {
    marginBottom: normalize(10),
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: normalize(10),
    paddingHorizontal: normalize(20),
  },
  sectionTitle: {
    fontSize: RFValue(14),
    fontFamily: Fonts.SemiBold,
    color: appColor.gradientBtnColors[0],
  },

  userItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: normalize(10),
  },
  avatar: {
    width: normalize(40),
    height: normalize(40),
    borderRadius: normalize(20),
    marginRight: normalize(10),
    marginLeft: normalize(20),
  },
  userInfo: {
    justifyContent: "center",
    flex: 1,
  },
  userName: {
    fontSize: RFValue(14),
    fontFamily: Fonts.SemiBold,
    lineHeight: normalize(20),
    color: appColor.black,
    paddingBottom: normalize(5),
  },
  timeStamp: {
    fontSize: RFValue(12),
    fontFamily: Fonts.Medium,
    lineHeight: normalize(20),
    color: appColor.black,
  },
  footerText: {
    paddingLeft: normalize(20),
    fontSize: RFValue(12),
    lineHeight: normalize(20),
    color: appColor.secondaryLabel,
    marginTop: normalize(10),
  },
  underline: {
    height: 0.5,
    backgroundColor: appColor.secondaryLabel,
    marginTop: normalize(10),
  },
  divider: {
    height: 0.5,
    backgroundColor: appColor.secondaryLabel,
    marginTop: normalize(10),
    width: "82%",
    alignSelf: "flex-end",
  },
  dropdown: {
    position: "absolute",
    top: 45,
    right: 22,
    backgroundColor: appColor.white,
    borderRadius: 5,
    elevation: 3,
  },
  dropdownItem: {
    padding: normalize(15),
  },
  dropdownText: {
    color: appColor.black,
  },
  optionsButton: {
    marginRight: normalize(7),
  },
});
