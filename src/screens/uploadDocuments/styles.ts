import { StyleSheet } from "react-native";
import { appColor } from "../../constants/colors";
import { WINDOW_WIDTH, normalize } from "../../utils/normalize";
import Fonts from "../../constants/fonts";
import { RFValue } from "react-native-responsive-fontsize";

export default StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: appColor.bgColor,
  },
  flex: { flex: 1 },
  scrollview: {
    marginTop: normalize(50),
    paddingHorizontal: normalize(18),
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
  title: {
    fontFamily: Fonts.SemiBold,
    fontSize: RFValue(18),
    lineHeight: normalize(24),
    color: appColor.black,
    paddingTop: normalize(15),
    textAlign: "left",
  },
  titlestyle: {
    fontFamily: Fonts.Bold,
    fontSize: RFValue(16),
    lineHeight: normalize(24),
    color: appColor.black,
    paddingBottom: normalize(16),
  },
  itemStyle: {
    fontFamily: Fonts.Medium,
    fontSize: RFValue(16),
    lineHeight: normalize(24),
    color: appColor.black,
  },
  label: {
    position: "absolute",
    backgroundColor: appColor.black,
    left: 22,
    top: 8,
    zIndex: 999,
    paddingHorizontal: 8,
    fontSize: normalize(14),
    lineHeight: normalize(16),
  },
  dropdown: {
    height: normalize(48),
    borderWidth: 0.5,
    borderRadius: normalize(16),
    paddingHorizontal: normalize(8),
    marginBottom: normalize(30),
  },
  placeholderStyle: {
    fontFamily: Fonts.Medium,
    fontSize: normalize(16),
    lineHeight: normalize(21),
    color: appColor.black,
    paddingLeft: normalize(8),
  },
  selectedTextStyle: {
    fontFamily: Fonts.SemiBold,
    fontSize: normalize(18),
    lineHeight: normalize(21),
    color: appColor.black,
    paddingLeft: normalize(8),
  },
  inputSearchStyle: {
    fontFamily: Fonts.Medium,
    height: normalize(42),
    fontSize: normalize(16),
    lineHeight: normalize(21),
    color: appColor.black,
  },
  item: {
    padding: normalize(17),
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  textItem: {
    flex: 1,
    fontSize: normalize(16),
    fontFamily: Fonts.Medium,
    lineHeight: normalize(21),
  },
  textErrorStyle: {
    marginBottom: normalize(10),
    marginRight: normalize(50),
  },
  uploadbox: {
    alignItems: "center",
    marginTop: normalize(72),
  },
  boxView: {
    alignItems: "center",
    justifyContent: "center",
    width: WINDOW_WIDTH / 2.3,
    height: WINDOW_WIDTH / 2.3,
    backgroundColor: appColor.smoke_white,
    borderRadius: normalize(12),
  },
  uploadButton: {
    marginTop: normalize(30),
    alignSelf: "center",
    height: normalize(50),
    width: "60%",
    backgroundColor: appColor.primary,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: normalize(30),
    borderRadius: normalize(30),
  },
  uploadLabel: {
    fontSize: normalize(16),
    fontFamily: Fonts.SemiBold,
    lineHeight: normalize(21),
    color: appColor.white,
  },
  clickIcon: {
    width: normalize(150),
    height: normalize(150),
  },
  emailInputMargin: {
    borderRadius: normalize(16),
    height: normalize(52),
  },
  emailInput: {
    borderRadius: normalize(16),
    width: WINDOW_WIDTH / 1.1,
    alignSelf: "center",
  },
  icon: { paddingRight: normalize(5) },
  emptyListLabel: {
    fontFamily: Fonts.Medium,
    fontSize: normalize(16),
    lineHeight: normalize(20),
    color: appColor.InputError,
    paddingBottom: normalize(20),
  },
  fileLabel: {
    fontFamily: Fonts.Medium,
    fontSize: RFValue(14),
    lineHeight: normalize(24),
    color: appColor.black,
    paddingTop: normalize(30),
    textAlign: "center",
  },
});
