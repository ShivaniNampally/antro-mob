import { StyleSheet } from "react-native";
import { appColor } from "../../constants/colors";
import { normalize } from "../../utils/normalize";
import Fonts from "../../constants/fonts";
import { RFValue } from "react-native-responsive-fontsize";

export default StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: appColor.bgColor,
    paddingBottom: normalize(10),
  },
  scrollview: {
    marginTop: normalize(30),
    paddingHorizontal: normalize(16),
  },
  itemLeft: {
    flex: 2,
    flexDirection: "row",
    alignItems: "center",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingStart: normalize(20),
    marginVertical: normalize(10),
    backgroundColor: appColor.white,
    marginHorizontal: normalize(16),
    paddingVertical: normalize(12),
    borderRadius: normalize(12),
  },
  itemRight: {
    flex: 0.7,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    paddingEnd: normalize(20),
  },
  modalContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: appColor.semiTransparent,
  },
  modalContent: {
    width: "92%",
    padding: normalize(20),
    backgroundColor: appColor.white,
    borderRadius: normalize(10),
  },
  headerContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  modalTitle: {
    fontSize: RFValue(18),
    paddingLeft: normalize(5),
    color: appColor.black,
    lineHeight: normalize(25),
    fontFamily: Fonts.Bold,
    paddingTop: normalize(15),
  },
  modalText: {
    paddingTop: normalize(10),
    fontSize: RFValue(13),
    paddingLeft: normalize(5),
    color: appColor.greyText,
    lineHeight: normalize(20),
    fontFamily: Fonts.Medium,
    paddingBottom: normalize(10),
  },
  deleteButton: {
    marginVertical: normalize(12),
    justifyContent: "center",
    alignItems: "center",
    borderRadius: normalize(16),
    height: normalize(52),
    width: "100%",
  },
  cancelButton: {
    borderWidth: 1,
    borderColor: appColor.grey,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: normalize(16),
    height: normalize(52),
    width: "100%",
  },
  buttonText: {
    color: appColor.white,
    fontSize: normalize(14),
    lineHeight: normalize(20),
    fontFamily: Fonts.SemiBold,
  },
  cancelText: {
    color: appColor.black,
    fontSize: normalize(14),
    lineHeight: normalize(20),
    fontFamily: Fonts.SemiBold,
  },
  closeButton: {
    padding: normalize(10),
  },
  close: { alignSelf: "flex-end" },
  tickIcon: { alignSelf: "center", marginBottom: 10 },
  accountDelete: {
    fontSize: RFValue(18),
    paddingLeft: normalize(10),
    color: appColor.black,
    lineHeight: normalize(25),
    fontFamily: Fonts.Bold,
    paddingVertical: normalize(10),
    alignSelf: "center",
  },
  accountText: {
    fontSize: RFValue(13),
    textAlign: "center",
    color: appColor.black,
    lineHeight: normalize(20),
    fontFamily: Fonts.Regular,
    paddingBottom: normalize(10),
  },
  checkboxContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginLeft: normalize(5),
    paddingBottom: normalize(10),
  },
  checkbox: {
    marginRight: normalize(10),
  },
  checkboxText: {
    fontSize: RFValue(13),
    textAlign: "left",
    color: appColor.greyText,
    lineHeight: normalize(18),
    fontFamily: Fonts.Regular,
    paddingRight: normalize(9),
    paddingTop: normalize(10),
  },
  redColor: { backgroundColor: appColor.red },
  greyColor: {
    backgroundColor: appColor.disableaGrey,
  },
  Icon: {
    marginRight: normalize(10),
  },
});
