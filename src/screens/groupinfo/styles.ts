import { StyleSheet } from "react-native";
import { appColor } from "../../constants/colors";
import { normalize } from "../../utils/normalize";
import Fonts from "../../constants/fonts";
import { RFValue } from "react-native-responsive-fontsize";

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: appColor.bgColor,
  },
  header: { backgroundColor: appColor.white },

  profileContainer: {
    alignItems: "center",
    marginBottom: normalize(10),
    backgroundColor: appColor.white,
  },
  imageContainer: {
    position: "relative",
  },
  profileImage: {
    width: normalize(140),
    height: normalize(140),
    borderRadius: normalize(70),
  },
  profileName: {
    fontFamily: Fonts.Bold,
    fontSize: RFValue(18),
    marginTop: normalize(10),
    color: appColor.black,
    textAlign: "center",
    paddingBottom: normalize(7),
  },
  groupInfo: {
    fontFamily: Fonts.Medium,
    fontSize: RFValue(14),
    color: appColor.greyText,
    marginBottom: normalize(30),
  },
  descriptionContainer: {
    paddingHorizontal: normalize(20),
    paddingVertical: normalize(20),
    backgroundColor: appColor.white,
    marginBottom: normalize(10),
  },
  descriptionTitle: {
    fontFamily: Fonts.Bold,
    fontSize: RFValue(14),
    color: appColor.darkLabel,
    lineHeight: normalize(20),
    paddingBottom: normalize(10),
  },
  descriptionText: {
    fontFamily: Fonts.Regular,
    fontSize: RFValue(11),
    color: appColor.darkLabel,
    lineHeight: normalize(20),
  },

  // Members Container
  membersContainer: {
    paddingHorizontal: normalize(20),
    paddingVertical: normalize(20),
    backgroundColor: appColor.white,
    shadowColor: appColor.black,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  memberTitle: {
    fontFamily: Fonts.Regular,
    fontSize: RFValue(12),
    marginBottom: normalize(10),
    color: appColor.black,
  },
  addMemberButton: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: normalize(15),
  },
  icon: {
    marginRight: normalize(10),
  },
  memberIcon: {
    width: normalize(45),
    height: normalize(45),
    borderRadius: normalize(23),
    justifyContent: "center",
    alignItems: "center",
    marginRight: normalize(10),
  },
  addMemberText: {
    fontFamily: Fonts.SemiBold,
    fontSize: RFValue(14),
    color: appColor.black,
  },
  memberList: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: normalize(10),
  },
  memberName: {
    fontFamily: Fonts.Regular,
    fontSize: RFValue(14),
    color: appColor.black,
    width: "70%",
    textAlign: "left",
  },
  editIcon: {
    position: "absolute",
    alignSelf: "flex-end",
    right: "2%",
    top: "75%",
    shadowColor: appColor.black,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 1,
    shadowRadius: 4,
    elevation: 3,
    width: normalize(30),
    height: normalize(30),
    borderRadius: normalize(15),
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: appColor.white,
  },
  // Full screen modal container
  fullScreenModalContainer: {
    flex: 1,
    backgroundColor: appColor.white,
  },
  modalHeader1: {
    marginTop: normalize(20),
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingRight: normalize(12),
  },

  // Modal Header with Title and Close Icon
  modalHeader: {
    paddingVertical: normalize(20),
    borderBottomWidth: 1,
    borderBottomColor: appColor.grey,
    padding: normalize(20),
  },

  modalTitle: {
    fontSize: RFValue(18),
    fontFamily: Fonts.Bold,
    color: appColor.black,
    lineHeight: normalize(40),
  },

  descriptionTextInput: {
    maxHeight: normalize(150),
    color: appColor.black,
    fontSize: RFValue(14),
    lineHeight: normalize(22),
    fontFamily: Fonts.SemiBold,
  },

  // Underline for description
  underline: {
    height: normalize(4),
    backgroundColor: appColor.bgColor, // Line color for underline
    marginTop: normalize(5),
  },

  // Information Text in Modal
  modalInfoText: {
    fontSize: RFValue(10),
    color: appColor.disableaGrey,
    lineHeight: normalize(15),
    fontFamily: Fonts.Regular,
    marginTop: normalize(10),
  },

  horizontalLine: {
    borderBottomWidth: 1,
    borderColor: appColor.grey,
  },
  modalActions: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  modalCancelButton: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  modalOkButton: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  modalCancelText: {
    color: appColor.primary,

    fontSize: RFValue(14),
    fontFamily: Fonts.Regular,
    lineHeight: normalize(20),
  },
  modalOkText: {
    fontSize: RFValue(14),
    fontFamily: Fonts.Regular,
    lineHeight: normalize(20),
    color: appColor.primary,
  },
  // Vertical divider between Cancel and OK buttons
  verticalDivider: {
    width: 1,
    height: normalize(70), // Adjust height as needed
    backgroundColor: appColor.grey,
  },
  modalContent: {
    flex: 1, // Allow content to grow and push buttons down

    justifyContent: "flex-end",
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
    color: appColor.black,
  },
  bottomText: {
    fontFamily: Fonts.SemiBold,
    fontSize: RFValue(14),
    lineHeight: normalize(20),
    marginLeft: normalize(20),
    paddingBottom: normalize(21),
    color: appColor.black,
  },
  headerSection: { alignSelf: "center" },
  margin: { marginLeft: normalize(12) },
  adminBox: {
    padding: normalize(6),
    borderWidth: 0.5,
    borderRadius: normalize(8),
  },
  adminText: {
    color: appColor.black,
    fontSize: RFValue(8),
    fontFamily: Fonts.Bold,
    lineHeight: normalize(12),
  },
});
