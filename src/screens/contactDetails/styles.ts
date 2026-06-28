import { StyleSheet } from "react-native";
import { appColor } from "../../constants/colors";
import { normalize, WINDOW_HEIGHT, WINDOW_WIDTH } from "../../utils/normalize";
import { RFValue } from "react-native-responsive-fontsize";
import Fonts from "../../constants/fonts";

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: appColor.white,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: normalize(10),
    marginTop: normalize(12),
    paddingHorizontal: normalize(12),
  },
  headerSection: {
    backgroundColor: "#EAF0FF",
    marginBottom: normalize(50),
  },
  optionsContainer: {
    position: "absolute",
    top: normalize(50),
    right: normalize(22),
    backgroundColor: "white",
    borderRadius: 8,
    elevation: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    zIndex: 10,
    width: normalize(150),
    paddingVertical: normalize(8),
  },
  optionItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: normalize(12),
  },
  optionIcon: {
    marginRight: normalize(10),
  },

  optionText: {
    fontSize: RFValue(13),
    color: appColor.red,
    fontFamily: Fonts.Regular,
    lineHeight: normalize(20),
  },

  profileContainer: {
    alignItems: "center",

    backgroundColor: appColor.white,
  },
  imageWrapper: {
    position: "relative",
  },
  profileImage: {
    width: normalize(100),
    height: normalize(100),
    borderRadius: normalize(50),
    position: "static",
    left: WINDOW_WIDTH / 2.7,
    top: WINDOW_WIDTH / 8,
    // borderWidth: 5,
    // borderColor: appColor.white,
    backgroundColor: appColor.white, // ✅ FIX: ensures no black edge artifact
  },

  fallbackAvatar: {
    width: normalize(100),
    height: normalize(100),
    borderRadius: normalize(50),
    backgroundColor: appColor.LightBlue,
    alignItems: "center",
    justifyContent: "center",
    position: "static",
    left: WINDOW_WIDTH / 2.7,
    top: WINDOW_WIDTH / 8,
    borderWidth: 5,
    borderColor: appColor.white,
  },
  personIconView: {
    position: "static",
    left: WINDOW_WIDTH / 2.7,
    top: WINDOW_WIDTH / 8,
    borderWidth: 5,
    borderColor: appColor.white,
    width: normalize(100),
    height: normalize(100),
    borderRadius: normalize(50),
    backgroundColor: appColor.LightBlue,
  },
  personIcon: {
    position: "static",
    left: WINDOW_WIDTH / 25,
    top: WINDOW_WIDTH / 35,
  },
  initials: {
    fontSize: RFValue(16),
    lineHeight: normalize(24),
    color: appColor.black,
    fontFamily: Fonts.SemiBold,
    alignSelf: "center",
  },
  verifyBadge: {
    position: "absolute",
    right: WINDOW_WIDTH / 1.82,
    top: WINDOW_HEIGHT / 15,
  },
  contactRow: {
    flexDirection: "column",
    alignItems: "center",
  },
  nameRow: {
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: normalize(12),
  },
  numberRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: normalize(4),
  },

  verifyBadgeName: {
    marginLeft: normalize(4),
    marginTop: normalize(4),
  },

  verifyBadgeNumber: {
    marginLeft: normalize(4),
  },

  contactName: {
    fontSize: normalize(22),
    lineHeight: normalize(28),
    color: appColor.black,
    fontFamily: Fonts.Bold,
    textAlign: "center",
    flexWrap: "wrap",
    flexDirection: "row",
    paddingHorizontal: normalize(10),
  },
  contactNumber: {
    fontSize: normalize(15),
    lineHeight: normalize(18),
    color: appColor.greyText,
    fontFamily: Fonts.Medium,
    paddingTop: normalize(5),
  },
  contactLocation: {
    fontSize: normalize(12),
    lineHeight: normalize(16),
    color: appColor.greyText,
    fontFamily: Fonts.Medium,
    paddingTop: normalize(5),
  },
  actionButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: appColor.white,
    paddingVertical: normalize(20),
    paddingHorizontal: normalize(15),
  },
  actionButtonWrapper: {
    alignItems: "center",
  },
  actionButton: {
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    width: normalize(105),
    height: normalize(50),
    borderRadius: normalize(12),
    backgroundColor: appColor.lightGrey,
    shadowColor: appColor.black,
    shadowOpacity: 0.1,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: normalize(5),
    marginRight: normalize(8),
  },
  icon: {
    marginBottom: normalize(5),
  },
  actionText: {
    fontSize: normalize(12.5),
    lineHeight: normalize(14),
    color: appColor.greyText,
    fontFamily: Fonts.Bold,
    paddingTop: normalize(8),
  },
  historyContainer: {
    marginHorizontal: normalize(14),
    paddingTop: normalize(20),
    paddingHorizontal: normalize(16),
    backgroundColor: appColor.white,
    borderWidth: 1,
    borderRadius: normalize(14),
    borderColor: appColor.lighterGrey,
    paddingBottom: normalize(12),
  },
  historyTitle: {
    fontSize: normalize(18),
    lineHeight: normalize(20),
    color: appColor.greyText,
    fontFamily: Fonts.Bold,
    marginBottom: normalize(10),
  },
  callItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: normalize(10),
  },
  callTime: {
    fontSize: normalize(14),
    lineHeight: normalize(18),
    color: appColor.greyText,
    fontFamily: Fonts.SemiBold,
  },
  callDetailsView: {
    marginLeft: normalize(12),
    marginBottom: normalize(3),
  },
  callDetails: {
    fontSize: normalize(12),
    lineHeight: normalize(16),
    color: appColor.iconGrey,
    fontFamily: Fonts.Medium,
  },
  viewAll: {
    textAlign: "center",
    marginVertical: normalize(10),
    fontSize: normalize(16),
    lineHeight: normalize(20),
    color: appColor.primary_new,
    fontFamily: Fonts.Bold,
  },
  callTypeIcon: { marginTop: normalize(5) },
  seperator: {
    height: 1,
    backgroundColor: appColor.lighterGrey,
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: normalize(16),
    paddingVertical: normalize(12),
  },

  titleWrapper: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },

  modalTitle: {
    fontSize: RFValue(16),
    fontFamily: Fonts.SemiBold,
    lineHeight: normalize(22),
    color: appColor.black,
    textAlign: "center",
  },

  callHistorySubtitle: {
    fontSize: RFValue(12),
    fontFamily: Fonts.SemiBold,
    lineHeight: normalize(18),
    color: appColor.secondaryLabel,
    paddingTop: normalize(4),
  },
  //Empty view
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: normalize(30),
  },
  emptyView: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyTitle: {
    textAlign: "center",
    fontSize: RFValue(16),
    fontFamily: Fonts.Bold,
    lineHeight: normalize(24),
    color: appColor.greyText,
  },
  emptyText: {
    textAlign: "center",
    fontSize: RFValue(12),
    fontFamily: Fonts.Regular,
    lineHeight: normalize(16),
    color: appColor.greyText,
    paddingTop: normalize(8),
  },
  reportContainer: {
    backgroundColor: appColor.white,
    borderWidth: 1,
    borderColor: appColor.dark_primary,
    borderRadius: normalize(10),
    margin: normalize(12),
    paddingVertical: normalize(4),
    paddingHorizontal: normalize(12),
  },
  reportHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: normalize(5),
  },
  titleWithIcon: {
    flexDirection: "row",
    alignItems: "center",
  },

  reportTitle: {
    fontSize: RFValue(11),
    fontFamily: Fonts.Medium,
    color: appColor.black,
    lineHeight: normalize(19),
  },

  dropdownBox: {
    minWidth: normalize(130),
    borderRadius: normalize(10),
    paddingHorizontal: normalize(10),
    backgroundColor: appColor.lightGrey,
    marginVertical: normalize(5),
  },

  itemTextStyle: {
    color: appColor.secondaryLabel,
    fontSize: RFValue(10),
    fontFamily: Fonts.SemiBold,
    lineHeight: normalize(18),
  },
  dropdownContainer: {
    marginBottom: normalize(12),
    borderRadius: normalize(10),
    marginTop: normalize(4),
  },
  placeholderText: {
    color: appColor.secondaryLabel,
    fontSize: RFValue(10),
    fontFamily: Fonts.SemiBold,
    lineHeight: normalize(18),
  },
  inputContainer: {
    position: "relative",
    borderWidth: 1,
    borderColor: appColor.placeHolder,
    borderRadius: normalize(8),
    padding: normalize(8),
    justifyContent: "flex-start",
  },

  charCount: {
    position: "absolute",
    right: 10,
    bottom: 8,
    fontSize: RFValue(10),
    color: appColor.secondaryLabel,
    fontFamily: Fonts.Light,
    lineHeight: normalize(16),
  },
  textInput: {
    borderRadius: normalize(8),
    paddingBottom: normalize(18),
    height: normalize(80),
    textAlignVertical: "top",
    fontSize: RFValue(12),
    color: "#c2c2c2",
    marginHorizontal: normalize(5),
    fontFamily: Fonts.Medium,
    lineHeight: normalize(19),
  },
  buttonsRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginVertical: normalize(12),
    marginRight: normalize(5),
  },
  cancelButton: {
    paddingVertical: normalize(10),
    paddingHorizontal: normalize(16),
    marginRight: normalize(10),
  },
  cancelText: {
    color: appColor.black,
    fontSize: RFValue(10),
    fontFamily: Fonts.Regular,
    lineHeight: normalize(16),
  },
  reportButton: {
    backgroundColor: appColor.red,
    paddingVertical: normalize(10),
    paddingHorizontal: normalize(16),
    borderRadius: normalize(10),
  },
  reportText: {
    color: appColor.white,
    fontSize: RFValue(10),
    fontFamily: Fonts.Regular,
    lineHeight: normalize(16),
  },
});
