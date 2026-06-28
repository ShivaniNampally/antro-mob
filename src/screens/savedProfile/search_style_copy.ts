import { StyleSheet } from "react-native";
import { appColor } from "../../constants/colors";
import { WINDOW_HEIGHT, WINDOW_WIDTH, normalize } from "../../utils/normalize";
import Fonts from "../../constants/fonts";
import { RFValue } from "react-native-responsive-fontsize";

export default StyleSheet.create({
  safeAreaMain: {
    flex: 1,
  },
  skillSetView: {
    backgroundColor: appColor.white,
    height: normalize(30),
    marginTop: normalize(20),
    borderRadius: normalize(20),
    marginRight: normalize(15),
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: appColor.profileCardBorder,
  },
  exexternalProfileListView: {
    marginTop: normalize(20),
    borderWidth: 1,
    borderColor: appColor.profileCardBorder,
    borderRadius: normalize(16),
    height: WINDOW_HEIGHT / 4.15,
    width: WINDOW_WIDTH / 1.12,
    backgroundColor: appColor.smoke_white,
    alignContent: "center",
    shadowColor: appColor.grey,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.35,
    shadowRadius: 4.84,
    elevation: normalize(12),
  },
  heartIcon: {
    marginRight: normalize(5),
  },
  chatIcon: {
    marginRight: normalize(5),
    marginLeft: normalize(20),
  },
  cardProfileImage: {
    width: normalize(62),
    height: normalize(62),
    borderRadius: 50,
    marginRight: normalize(10),
  },
  headerLeft: {
    flex: 2,
    flexDirection: "row",
    alignItems: "center",
    paddingStart: normalize(20),
  },
  headerRight: {
    flex: 0.7,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    paddingEnd: normalize(20),
  },
  inputContainer: {
    backgroundColor: "white",
    padding: 10,
    height: normalize(57),
    alignItems: "center",
    justifyContent: "center",
  },
  wrapper: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: appColor.smoke_white,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.35,
    shadowRadius: 4.84,
    elevation: normalize(12),
  },
  count: {
    fontFamily: Fonts.Medium,
    fontSize: RFValue(13),
    lineHeight: normalize(17),
  },
  emptyView: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    marginTop: WINDOW_HEIGHT / 5.5,
  },
  headerBackground: {
    flexDirection: "row",
    width: "100%",
    height: normalize(71),
    marginTop: normalize(12),
  },
  externalUserLeftView: {
    flexDirection: "row",
    alignItems: "center",
    paddingStart: normalize(20),
  },
  externalUserRightView: {
    marginTop: normalize(10),
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
  },
  externalUserRole: {
    fontFamily: Fonts.Regular,
    fontSize: RFValue(12),
    lineHeight: normalize(17),
  },
  externalUserName: {
    fontFamily: Fonts.Regular,
    fontSize: RFValue(13),
    lineHeight: normalize(23),
    marginVertical: normalize(5),
  },
  aboutUser: {
    fontFamily: Fonts.Medium,
    fontSize: RFValue(13),
    lineHeight: normalize(17),
    paddingTop: normalize(5),
    color: appColor.aboutUser,
    width: "26%",
  },
  defaultIcon: {
    marginRight: normalize(16),
    width: normalize(58),
    height: normalize(58),
  },
  verifyIcon: {
    marginLeft: normalize(8),
    marginTop: normalize(5),
  },
  infoIcon: {
    alignSelf: "flex-end",
    paddingRight: normalize(16),
  },
  hitslop: {
    top: normalize(30),
    bottom: normalize(30),
    left: normalize(50),
    right: normalize(50),
  },
  infoLottie: {
    width: normalize(30),
    height: normalize(30),
  },
  divider: {
    marginTop: normalize(40),
    marginBottom: normalize(20),
  },
  elementWrapper: { width: "80%" },
  rowView: {
    flexDirection: "row",
    alignItems: "center",
  },
  searchIcon: {
    width: normalize(30),
    height: normalize(30),
  },
  noresultIcon: {
    width: WINDOW_HEIGHT / 3.5,
    height: WINDOW_HEIGHT / 3.5,
  },
});
