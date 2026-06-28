import { StyleSheet } from "react-native";
import { appColor } from "../../constants/colors";
import { normalize } from "../../utils/normalize";
import Fonts from "../../constants/fonts";
import { RFValue } from "react-native-responsive-fontsize";

export default StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: appColor.bgColor,
  },
  safeAreaMain: {
    flex: 1,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  closeView: {
    margin: normalize(16),
    alignSelf: "flex-end",
  },
  cardProfileImage: {
    width: normalize(118),
    height: normalize(118),
    borderRadius: normalize(59),
    marginRight: normalize(10),
    marginTop: normalize(25),
    borderWidth: 2,
    borderColor: appColor.primary_light,
    marginBottom: normalize(10),
  },
  userIcon: { marginRight: normalize(10), marginTop: normalize(5) },
  userName: {
    fontFamily: Fonts.SemiBold,
    fontSize: RFValue(22),
    lineHeight: normalize(28),
    paddingVertical: normalize(8),
    color: appColor.black,
  },
  userVerified: { marginLeft: normalize(5) },
  userRole: {
    fontFamily: Fonts.SemiBold,
    fontSize: RFValue(12),
    lineHeight: normalize(20),
    paddingBottom: normalize(20),
    color: appColor.greyText,
  },
  profileCardBack: {
    alignItems: "center",
    backgroundColor: appColor.white,
    height: "auto",
    padding: normalize(30),
    borderRadius: normalize(14),
    marginHorizontal: normalize(35),
    borderColor: appColor.primary_light,
    borderWidth: normalize(4),
    shadowColor: appColor.smoke_white,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  shareLinkText: {
    flexDirection: "row",
    backgroundColor: appColor.white,
    height: normalize(60),
    marginTop: normalize(20),
    borderRadius: normalize(8),
    marginHorizontal: normalize(35),
    shadowColor: appColor.smoke_white,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  headerLeft: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    paddingStart: normalize(20),
  },
  headerRight: {
    flex: 0.2,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    paddingEnd: normalize(20),
  },
  qrText: {
    fontFamily: Fonts.Regular,
    fontSize: RFValue(12),
    lineHeight: normalize(16),
    marginBottom: normalize(10),
    marginTop: normalize(20),
  },
  shareProfileText: {
    fontSize: RFValue(14),
  },
  linkLabel: {
    fontFamily: Fonts.Medium,
    fontSize: RFValue(13),
    lineHeight: normalize(18),
    color: appColor.darkLabel,
  },
});
