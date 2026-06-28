import { Platform, StyleSheet } from "react-native";
import { normalize } from "../../utils/normalize";
import Fonts from "../../constants/fonts";
import { appColor } from "../../constants/colors";
import { RFValue } from "react-native-responsive-fontsize";

export default StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: appColor.bgColor,
  },
  profileCardView: {
    height: Platform.OS == "ios" ? normalize(245) : normalize(220),
    paddingVertical: normalize(10),
  },
  headerBackground: {
    flexDirection: "row",
    width: "100%",
    height: normalize(71),
  },
  headerLeft: {
    flex: 2,
    flexDirection: "row",
    alignItems: "center",
    paddingStart: normalize(20),
  },
  userIcon: { marginRight: normalize(10) },
  headerTitleContainer: {
    paddingLeft: normalize(12),
    paddingBottom: normalize(16),
  },
  cardProfileImage: {
    width: normalize(62),
    height: normalize(62),
    borderRadius: 50,
    marginRight: normalize(10),
  },
  headerRight: {
    flex: 0.7,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    paddingEnd: normalize(20),
  },infoView:{ marginLeft: normalize(22) },
  userName: {
    fontFamily: Fonts.SemiBold,
    fontSize: RFValue(20),
    lineHeight: normalize(27),
    marginTop: normalize(5),
  },
  userRole: {
    fontFamily: Fonts.Regular,
    fontSize: RFValue(12),
    lineHeight: normalize(17),
    marginVertical: normalize(5),
  },
  divider: { marginVertical: normalize(10), width: "96%" },
  count: {
    fontFamily: Fonts.Medium,
    fontSize: RFValue(12),
    lineHeight: normalize(17),
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
  },
  shareIcon: {
    marginRight: normalize(10),
  },
  heartIcon: {
    marginRight: normalize(5),
  },
  chatIcon: {
    marginRight: normalize(5),
    marginLeft: normalize(20),
  },
  templateView: { margin: normalize(25) },
  templateWrapper: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  flexview: { flex: 1 },
  bottomSection: {
    flex: 1,
    marginTop: normalize(35),
  },
  templateSubView: {
    borderWidth: 1,
    borderRadius: normalize(8),
    backgroundColor: "#fff",
    width: normalize(90),
    height: normalize(65),
    marginTop: normalize(27),
    alignItems: "center",
    justifyContent: "center",
  },tabBar:{ backgroundColor: "#000" },
  tabTitle: {
    color: "#000",
    margin: normalize(8),
  },
  titleLabel: {
    fontSize: RFValue(16),
    fontFamily: Fonts.Medium,
    lineHeight: normalize(24),
    color: appColor.black,
    paddingLeft: normalize(12),
    paddingBottom: normalize(12),
  },
});
