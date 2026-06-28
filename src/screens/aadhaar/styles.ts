import { StyleSheet } from "react-native";
import { WINDOW_WIDTH, normalize } from "../../utils/normalize";
import Fonts from "../../constants/fonts";
import { appColor } from "../../constants/colors";
import { RFValue } from "react-native-responsive-fontsize";

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: normalize(5),
    backgroundColor: appColor.bgColor,
  },
  marginTop: {
    marginTop: normalize(35),
  },
  flex: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: normalize(20),
    paddingTop: normalize(20),
  },
  aadhaarInputMargin: {
    borderRadius: normalize(16),
    height: normalize(52),
  },
  aadhaarSignupLabel: {
    fontSize: RFValue(18),
    lineHeight: normalize(24),
    fontFamily: Fonts.SemiBold,
    color: appColor.white,
  },
  aadhaarSecondaryLabel: {
    fontSize: RFValue(12),
    lineHeight: normalize(18),
    fontFamily: Fonts.SemiBold,
    color: appColor.secondaryLabel,
    textAlign: "center",
    paddingBottom:normalize(20)
  },
  aadhaarInputTop: {
    marginTop: normalize(24),
  },
  aadhaarTitle: {
    fontSize: RFValue(20),
    lineHeight: normalize(25),
    color: appColor.darkLabel,
    fontFamily: Fonts.Bold,
    paddingBottom: normalize(10),
  },
  aadhaarInput: {
    borderRadius: normalize(16),
    width: WINDOW_WIDTH / 1.2,
  },

  dropdownWrapper: {
    width: WINDOW_WIDTH / 1.2,
  },
  dropdown: {
    height: normalize(52),
    borderColor: appColor.disableaGrey,
    borderWidth: 0.6,
    borderRadius: normalize(16),
    paddingHorizontal: normalize(12),
    backgroundColor: appColor.white,
    marginBottom: normalize(12),
    flexDirection: "row",
    alignItems: "center",
  },
  dropdownOpen: {
    borderColor: appColor.primary_new,
    borderWidth: 1.5,
    shadowColor: appColor.primary_new,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 4,
  },

  dropdownContainer: {
    marginBottom: normalize(10),
    borderRadius: normalize(12),
    width: WINDOW_WIDTH / 1.2,
    backgroundColor: appColor.white,
    borderColor: appColor.disableaGrey,
    borderWidth: 0.6,
  },
  leftIconWithText: {
    flexDirection: "row",
    alignItems: "center",
    paddingLeft: normalize(4),
    paddingRight: normalize(25),
  },

  leftIconLabel: {
    color: appColor.black,
    fontSize: RFValue(14),
    fontFamily: Fonts.Regular,
    paddingLeft: normalize(8),
  },

  dropdownIconCircle: {
    width: normalize(36),
    height: normalize(36),
    borderRadius: normalize(18),
    alignItems: "center",
    justifyContent: "center",
    marginRight: normalize(10),
    marginLeft: normalize(4),
  },
  dropdownIconText: {
    fontSize: RFValue(16),
  },
  itemTextStyle: {
    color: appColor.black,
    fontSize: RFValue(14),
    fontFamily: Fonts.Regular,
  },

  selectedRow: {
    flexDirection: "row",
    alignItems: "center",
  },

  selectedText: {
    color: appColor.black,
    fontSize: RFValue(14),
    fontFamily: Fonts.Regular,
    paddingLeft: normalize(6),
  },

  dropdownItem: {
    paddingVertical: normalize(12),
    paddingHorizontal: normalize(12),
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  dropdownItemLeft: {
    flexDirection: "row",
    // alignItems: "center",
  },

  checkMark: {
    fontSize: RFValue(16),
    color: appColor.darkLabel,
  },

  // bottom icon area shown when dropdown is open
  dropdownBottomIconWrap: {
    width: WINDOW_WIDTH / 1.2,
    alignItems: "center",
    marginTop: normalize(8),
    marginBottom: normalize(6),
  },
  dropdownBottomIconCircle: {
    width: normalize(60),
    height: normalize(60),
    borderRadius: normalize(30),
    alignItems: "center",
    justifyContent: "center",
  },
  dropdownBottomIconText: {
    fontSize: RFValue(26),
  },

  // photos upload styles
  photosContainer: {
    width: WINDOW_WIDTH / 1.2,
    marginTop: normalize(20),
    alignItems: "center",
  },
  cameraButton: {
    width: normalize(70),
    height: normalize(70),
    borderRadius: normalize(35),
    backgroundColor: "#fdebe6",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: normalize(18),
  },
  cameraEmoji: {
    fontSize: RFValue(28),
  },
  uploadLabel: {
    alignSelf: "flex-start",
    marginBottom: normalize(8),
    color: appColor.darkLabel,
    fontFamily: Fonts.SemiBold,
    fontSize: RFValue(14),
  },
  uploadDashedBox: {
    width: "100%",
    borderWidth: 1,
    borderStyle: "dashed",
    borderRadius: normalize(12),
    paddingVertical: normalize(28),
    alignItems: "center",
    marginBottom: normalize(20),
    borderColor: appColor.disableaGrey,
  },
  uploadBoxText: {
    color: appColor.secondaryLabel,
    fontFamily: Fonts.Regular,
    fontSize: RFValue(14),
  },
  verifyButtonWrapper: {
    width: "100%",
    marginTop: normalize(6),
    marginBottom: normalize(12),
  },

  bottomContainer: {
    paddingHorizontal: normalize(10),
    bottom: normalize(70),
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
  },
  bottomParagraphContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: normalize(10),
  },
  bottomParagraph: {
    fontSize: RFValue(11),
    lineHeight: normalize(20),
    color: appColor.secondaryLabel,
    textAlign: "center",
    fontFamily: Fonts.Regular,
  },
  serviceProviderName: {
    fontSize: RFValue(11),
    lineHeight: normalize(20),
    fontFamily: Fonts.SemiBold,
    color: appColor.dark_primary,
  },
  iconStyle: {
    marginRight: normalize(5),
    marginBottom: normalize(18),
  },
  errorMessage: {
    color: appColor.red,
    textAlign: "left",
    fontFamily: Fonts.Regular,
    lineHeight: normalize(16),
    fontSize: RFValue(12),
    paddingTop: normalize(9),
    paddingLeft: normalize(7),
  },

  // modals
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
    elevation: 5,
  },
  closeIcon: {
    position: "absolute",
    top: 10,
    right: 10,
  },
  logo: {
    marginVertical: normalize(20),
    alignSelf: "center",
  },
  title: {
    fontSize: RFValue(18),
    fontFamily: Fonts.Bold,
    color: appColor.DarkBlack,
    textAlign: "center",
    lineHeight: normalize(24),
    paddingBottom: normalize(20),
  },
  subTitle: {
    fontSize: RFValue(12),
    fontFamily: Fonts.SemiBold,
    color: appColor.secondaryLabel,
    textAlign: "center",
    lineHeight: normalize(20),
    paddingBottom: normalize(20),
  },
  button: {
    width: WINDOW_WIDTH / 1.35,
    marginHorizontal: normalize(5),
  },

  modalContainer2: {
    flex: 1,
    justifyContent: "flex-end",
    alignItems: "center",
    backgroundColor: appColor.semiTransparent,
  },
  modalContent: {
    width: "100%",
    paddingHorizontal: normalize(20),
    backgroundColor: appColor.bgColor,
    borderRadius: normalize(10),
    alignItems: "center",
    paddingTop: normalize(40),
    paddingBottom: normalize(20),
  },
  modalTitle: {
    fontSize: RFValue(18),
    lineHeight: normalize(26),
    color: appColor.DarkBlack,
    fontFamily: Fonts.SemiBold,
    paddingVertical: normalize(15),
    textAlign: "center",
  },
  modalSubTitle: {
    fontSize: RFValue(14),
    lineHeight: normalize(22),
    color: appColor.secondaryLabel,
    fontFamily: Fonts.Regular,
    textAlign: "center",
    paddingBottom: normalize(20),
  },
    bottomSheetMainView: {
      width: "100%",
      elevation: normalize(10),
      shadowColor: appColor.smoke_white,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.25,
      shadowRadius: 3.84,
    },
    bottomSheetRow: {
      flexDirection: "row",
      alignItems: "center",
    },
    bottomSheetText: {
      fontFamily: Fonts.SemiBold,
      fontSize: RFValue(16),
      lineHeight: normalize(20),
      marginLeft: normalize(20),
      paddingVertical: normalize(20),
    },
    bottomText: {
      fontFamily: Fonts.SemiBold,
      fontSize: RFValue(14),
      lineHeight: normalize(20),
      marginLeft: normalize(20),
      paddingBottom: normalize(21),
    },
    red: { color: appColor.red },
});
