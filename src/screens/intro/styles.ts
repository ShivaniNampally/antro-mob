import { Dimensions, StyleSheet } from "react-native";
import { normalize, WINDOW_WIDTH } from "../../utils/normalize";
import { appColor } from "../../constants/colors";
import { RFValue } from "react-native-responsive-fontsize";
import Fonts from "../../constants/fonts";

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: appColor.bgColor,
  },
  scrollView: {
    flex: 1,
  },
  slide: {
    width: Dimensions.get("window").width,
    justifyContent: "center",
    alignItems: "center",
    height: "100%",
  },
  imageStyle: {
    width: "100%",
    height: "100%",
  },
  buttonContainer: {
    position: "absolute",
    bottom: normalize(30),
    left: normalize(30),
  },
  buttonGradient: {
    paddingVertical: normalize(14),
    width: WINDOW_WIDTH * 0.85,
    borderRadius: normalize(30),
  },
  buttonText: {
    fontSize: RFValue(17),
    lineHeight: normalize(25),
    fontFamily: Fonts.Bold,
    color: appColor.white,
    letterSpacing: 0.2,
    textAlign: "center",
  },
  paginationWrapper: {
    flexDirection: "row",
  },
  paginationDots: {
    height: normalize(7),
    borderRadius: normalize(5),
    marginHorizontal: normalize(5),
  },
  fixedSlider: {
    position: "absolute",
    bottom: normalize(100),
    right: normalize(30),
    alignItems: "center",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.8)",
    justifyContent: "flex-end",
  },
  bottomSheetMainView: {
    width: "100%",
    backgroundColor: appColor.bgColor,
    borderTopLeftRadius: normalize(10),
    borderTopRightRadius: normalize(10),
  },
  actionSheetItemText: {
    fontSize: RFValue(15),
    fontFamily: Fonts.SemiBold,
    lineHeight: normalize(20),
    color: appColor.black,
  },
  titleContainer: {
    alignItems: "center",
    paddingBottom: normalize(10),
  },
  titleText: {
    fontSize: RFValue(25),
    fontFamily: Fonts.Bold,
    lineHeight: normalize(30),
    paddingTop: normalize(30),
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
  confirmButton: {
    borderRadius: normalize(12),
    width: WINDOW_WIDTH / 1.15,
    paddingVertical: normalize(14),
    marginTop: normalize(24),
    marginBottom: normalize(10),
    alignSelf: "center",
  },
  languageButton: { paddingLeft: normalize(20) },
  center: {
    alignSelf: "center",
    fontSize: RFValue(17),
    lineHeight: normalize(22),
    fontFamily: Fonts.Bold,
    color: appColor.white,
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
});
