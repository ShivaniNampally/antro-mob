import { StyleSheet } from "react-native";
import { appColor } from "../../constants/colors";
import { WINDOW_WIDTH, normalize } from "../../utils/normalize";
import Fonts from "../../constants/fonts";
import { RFValue } from "react-native-responsive-fontsize";

const shadowStyle = {
  shadowColor: appColor.smoke_white,
  shadowOffset: { width: 0, height: 2 },
  shadowOpacity: 0.25,
  shadowRadius: 3.84,
  elevation: normalize(8),
};

const iconBackground = (bgColor: string) => ({
  padding: normalize(7),
  borderRadius: 10,
  backgroundColor: bgColor,
});

export default StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: appColor.bgColor,
  },
  scroll: {
    paddingHorizontal: normalize(25),
  },
  containerWithMargin: {
    marginTop: normalize(24),
  },
  headerRow: {
    width: WINDOW_WIDTH / 1.12,
    backgroundColor: appColor.white,
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "center",
    padding: normalize(20),
    marginTop: normalize(20),
    marginBottom: normalize(16),
    borderRadius: normalize(20),
    ...shadowStyle,
  },
  headerColumn: {
    width: WINDOW_WIDTH / 1.12,
    backgroundColor: appColor.white,
    alignSelf: "center",
    padding: normalize(20),
    marginBottom: normalize(16),
    borderRadius: normalize(20),
    ...shadowStyle,
  },
  title: {
    fontSize: normalize(18),
    fontFamily: Fonts.Bold,
    color: appColor.disableaGrey,
    lineHeight: normalize(21),
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: appColor.white,
    paddingVertical: normalize(12),
    borderRadius: normalize(12),
  },
  userProfileViewRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  userVerified: {
    marginLeft: normalize(5),
  },
  itemLeft: {
    flex: 2,
    flexDirection: "row",
    alignItems: "center",
  },
  Icon: {
    marginRight: normalize(10),
  },
  email: { width: normalize(210) },
  itemRight: {
    flex: 0.7,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    paddingEnd: normalize(10),
  },
  iconView: {
    ...iconBackground(appColor.userIconBgColor),
  },
  cardProfileImage: {
    width: normalize(62),
    height: normalize(62),
    borderRadius: 50,
  },
  profileView: {
    marginStart: normalize(16),
  },
  logoutModal: {
    backgroundColor: appColor.white,
    width: "100%",
    alignSelf: "center",
    borderRadius: normalize(8),
    padding: normalize(12),
    paddingBottom: normalize(30),
    justifyContent: "center",
  },
  closeIcon: {
    position: "absolute",
    top: normalize(30),
    right: normalize(15),
  },
  labelView: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: normalize(70),
    paddingHorizontal: normalize(12),
  },
  btn: {
    borderRadius: normalize(8),
    backgroundColor: appColor.grey,
    paddingVertical: normalize(14),
    paddingHorizontal: normalize(16),
  },
  btnTitle: {
    fontFamily: Fonts.SemiBold,
    fontSize: RFValue(13),
    lineHeight: normalize(18),
    color: appColor.white,
  },
  warningBtn: {
    width: "45%",
    borderRadius: normalize(8),
    paddingHorizontal: normalize(15),
    marginTop: normalize(26),
    alignSelf: "center",
  },
  username: {
    width: "85%",
  },
  bottomSheetMainView: {
    width: "100%",
  },
  titleContainer: {
    alignItems: "center",
    paddingBottom: normalize(10),
  },
  titleText: {
    fontSize: RFValue(25),
    fontFamily: Fonts.Bold,
    lineHeight: normalize(30),
    paddingTop: normalize(20),
    color: appColor.black,
  },
  subText: {
    fontSize: RFValue(12),
    fontFamily: Fonts.SemiBold,
    lineHeight: normalize(16),
    paddingTop: normalize(12),
    color: appColor.greyText,
    paddingBottom: normalize(20),
  },
  center: {
    alignSelf: "center",
    fontSize: RFValue(17),
    lineHeight: normalize(22),
    fontFamily: Fonts.Bold,
    color: appColor.white,
  },
  confirmButton: {
    borderRadius: normalize(12),
    width: WINDOW_WIDTH / 1.15,
    paddingVertical: normalize(14),
    marginTop: normalize(24),
    marginBottom: normalize(5),
    marginLeft: normalize(12),
  },
  languageOptionContainer: {
    flexDirection: "row",
    alignItems: "center",
    padding: normalize(9),
  },
  margin: { marginHorizontal: normalize(18) },
  circleIndicator: {
    width: normalize(20),
    height: normalize(20),
    borderRadius: normalize(10),
    borderWidth: 1,
    borderColor: appColor.placeHolder,
    justifyContent: "center",
    alignItems: "center",
  },
  selectedCircle: {
    backgroundColor: appColor.boderColor,
    borderColor: appColor.boderColor,
  },
  actionSheetItemText: {
    fontSize: RFValue(15),
    fontFamily: Fonts.SemiBold,
    lineHeight: normalize(20),
    color: appColor.black,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: appColor.TransparentBlack,
  },
  modalContainer: {
    width: "85%",
    padding: normalize(20),
    backgroundColor: appColor.white,
    borderRadius: normalize(20),
    alignItems: "center",
    justifyContent: "center",
    elevation: 5,
  },
  close: {
    position: "absolute",
    top: 10,
    right: 10,
  },
  logo: {
    marginVertical: normalize(20),
  },
  label: {
    fontSize: RFValue(19),
    fontFamily: Fonts.Bold,
    color: appColor.DarkBlack,
    textAlign: "center",
    lineHeight: normalize(24),
    paddingBottom: normalize(10),
  },
  subtitle: {
    fontSize: RFValue(11),
    fontFamily: Fonts.SemiBold,
    color: appColor.secondaryLabel,
    textAlign: "center",
    lineHeight: normalize(18),
    paddingBottom: normalize(20),
  },
  button: {
    marginTop: normalize(10),
    width: WINDOW_WIDTH / 3,
  },
});
