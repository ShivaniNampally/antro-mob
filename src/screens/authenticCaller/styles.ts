import { StyleSheet, Platform } from "react-native";
import { RFValue } from "react-native-responsive-fontsize";

// local imports
import { normalize } from "../../utils/normalize";
import Fonts from "../../constants/fonts";
import { appColor } from "../../constants/colors";

const styles = StyleSheet.create({
  // Container
  container: {
    flex: 1,
    backgroundColor: appColor.white,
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

  // Header
  header: {
    paddingHorizontal: normalize(20),
    paddingVertical: normalize(15),
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  headerTitle: {
    color: appColor.black,
    fontSize: RFValue(20),
    fontFamily: Fonts.SemiBold,
    lineHeight: normalize(24),
    paddingTop: normalize(10),
  },
  headerTitle1: {
    color: appColor.black,
    fontSize: RFValue(20),
    fontFamily: Fonts.SemiBold,
    lineHeight: normalize(24),
    paddingTop: normalize(10),
    paddingRight: "30%",
  },

  // Search Bar
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: appColor.lightGrey,
    marginHorizontal: normalize(15),
    borderRadius: normalize(30),
    paddingHorizontal: normalize(15),
    marginTop: normalize(10),
    height: normalize(48),
    marginVertical: normalize(10),
  },
  searchIcon: {
    marginRight: normalize(10),
  },
  closeIcon: {
    marginLeft: normalize(10),
  },
  searchInput: {
    flex: 1,
    paddingVertical: normalize(10),
    fontSize: RFValue(13),
    fontFamily: Fonts.Medium,
    lineHeight: normalize(18),
  },

  // Call List Item
  callItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: normalize(15),
    backgroundColor: appColor.white,
    borderBottomWidth: 0.5,
    borderBottomColor: appColor.lightGrey,
  },
  callName: {
    marginLeft: normalize(10),
    fontSize: RFValue(15),
    fontFamily: Fonts.SemiBold,
    lineHeight: normalize(20),
    color: appColor.black,
    width:"90%"
  },
  callTime: {
    fontSize: RFValue(10),
    fontFamily: Fonts.Medium,
    lineHeight: normalize(15),
    color: appColor.greyText,
    paddingHorizontal: normalize(8),
  },
  dot: {
    marginRight: normalize(8),
    borderRadius: normalize(50),
    height: normalize(4),
    width: normalize(4),
    backgroundColor: appColor.greyText,
  },

  // Hidden Row for Swipe Action
  hiddenRow: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "flex-end",
    backgroundColor: appColor.greyText,
    alignItems: "center",
  },
  removeButton: {
    width: normalize(75),
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
  },

  // Contacts List
  contactItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: normalize(15),
    backgroundColor: appColor.white,
    borderBottomWidth: 1,
    borderBottomColor: appColor.lightGrey,
  },
  contactName: {
    fontSize: RFValue(15),
    fontFamily: Fonts.SemiBold,
    lineHeight: normalize(20),
    color: appColor.black,
  },

  // Section Header for Alphabetical Sorting
  sectionHeader: {
    backgroundColor: appColor.lightGrey,
    paddingVertical: normalize(7),
    paddingHorizontal: normalize(15),
    color: appColor.black,
    fontSize: RFValue(16),
    lineHeight: normalize(20),
    fontFamily: Fonts.SemiBold,
  },

  // Floating Action Button
  floatingButton: {
    position: "absolute",
    bottom: normalize(20),
    right: normalize(20),
    backgroundColor: appColor.primary_new,
    width: normalize(50),
    height: normalize(50),
    borderRadius: normalize(30),
    alignItems: "center",
    justifyContent: "center",
    elevation: normalize(5),
    shadowColor: appColor.black,
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.3,
    shadowRadius: 5,
  },
  topFloatingButton: {
    position: "absolute",
    top: normalize(10),
    right: normalize(20),
    backgroundColor: appColor.primary_new,
    width: normalize(50),
    height: normalize(50),
    borderRadius: normalize(30),
    alignItems: "center",
    justifyContent: "center",
    elevation: normalize(5),
    shadowColor: appColor.black,
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.3,
    shadowRadius: 5,
  },

  // Tab Bar
  tabBar: {
    backgroundColor: appColor.white,
    elevation: normalize(2),
  },
  tabLabel: {
    fontSize: RFValue(14.5),
    lineHeight: normalize(19),
    textAlign: "center",
    fontFamily: Fonts.SemiBold,
  },
  tabItem: {
    flex: 1,
    padding: normalize(16),
    alignItems: "center",
  },
  tabItemActive: {
    backgroundColor: appColor.white,
  },
  tabLabelActive: {
    fontSize: RFValue(14.5),
    lineHeight: normalize(19),
    color: appColor.primary_new,
    fontFamily: Fonts.SemiBold,
  },
  indicatorContainer: {
    height: normalize(5),
    width: "100%",
    position: "absolute",
    top: Platform.OS == "ios" ? normalize(40) : normalize(45),
    shadowColor: appColor.smoke_white,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: normalize(8),
  },
  indicatorStyle: {
    height: normalize(5),
    width: "50%",
    backgroundColor: appColor.dark_primary,
  },

  //contact list
  contactInfo: {
    marginLeft: normalize(10),
  },
  contactLocation: {
    fontSize: RFValue(12),
    lineHeight: normalize(18),
    color: appColor.iconGrey,
    fontFamily: Fonts.Medium,
    paddingTop: normalize(2),
  },
  avatar: {
    width: normalize(40),
    height: normalize(40),
    borderRadius: normalize(22),
  },
  fallbackAvatar: {
    width: normalize(40),
    height: normalize(40),
    borderRadius: normalize(22),
    backgroundColor: appColor.LightBlue,
    alignItems: "center",
    justifyContent: "center",
  },
  initials: {
    fontSize: RFValue(16),
    lineHeight: normalize(24),
    color: appColor.black,
    fontFamily: Fonts.SemiBold,
  },

  //add contact styles
  imageContainer: {
    alignItems: "center",
    marginBottom: normalize(20),
  },
  profileImage: {
    width: normalize(100),
    height: normalize(100),
    borderRadius: normalize(50),
  },
  placeholderImage: {
    width: normalize(100),
    height: normalize(100),
    borderRadius: normalize(50),
    backgroundColor: appColor.lightGrey,
    alignItems: "center",
    justifyContent: "center",
  },
  imageLabel: {
    marginTop: normalize(8),
    fontSize: normalize(14),
    color: appColor.greyText,
  },
  form: {
    backgroundColor: appColor.bgColor,
    padding: normalize(20),
    borderRadius: normalize(10),
  },
  label: {
    fontSize: normalize(14),
    fontWeight: "500",
    color: appColor.greyText,
    marginBottom: normalize(5),
  },
  input: {
    height: normalize(44),
    backgroundColor: appColor.white,
    borderRadius: normalize(8),
    paddingHorizontal: normalize(12),
    fontSize: normalize(16),
    color: appColor.greyText,
    marginBottom: normalize(15),
  },
  saveButton: {
    backgroundColor: "linear-gradient(90deg, #6A11CB, #2575FC)",
    paddingVertical: normalize(14),
    alignItems: "center",
    borderRadius: normalize(10),
    marginTop: normalize(20),
  },
  saveButtonText: {
    fontSize: normalize(16),
    fontWeight: "bold",
    color: appColor.white,
  },

  //image action sheet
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
    color: appColor.greyText,
  },
  center: { alignSelf: "center" },
  red: { color: appColor.red },
  continueButton: {
    width: "90%",
    alignSelf: "center",
    alignItems: "center",
  },
  buttonLabel: {
    fontFamily: Fonts.SemiBold,
    fontSize: RFValue(14),
    lineHeight: normalize(20),
    color: appColor.white,
  },

  // call history
  profileContainer: {
    width: normalize(42),
    height: normalize(42),
    borderRadius: normalize(25),
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: appColor.disableaGrey,
  },
  profileInitial: {
    width: normalize(42),
    height: normalize(42),
    borderRadius: normalize(25),
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: appColor.lighterGrey,
  },
  lastSeenText: {
    position: "absolute",
    bottom: -6,
    left: 20,
    paddingHorizontal: normalize(6),
    paddingVertical: normalize(2),
    fontSize: normalize(10),
    borderRadius: normalize(6),
    backgroundColor: "#E6F4EA",
    color: "#2E7D32",
    alignSelf: "center",
    overflow: "hidden",
    fontFamily: Fonts.Regular,
    maxWidth: 20,
  },
  profileInitialText: {
    fontFamily: Fonts.SemiBold,
    fontSize: RFValue(18),
    lineHeight: normalize(24),
    color: appColor.black,
  },
  verifyBadge: {
    position: "absolute",
    left: normalize(3),
    bottom: normalize(28),
  },
  verifiedBadge: {
    position: "absolute",
    left: normalize(-44),
    bottom: normalize(26),
  },
  imageOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 50, // Match profileInitial if it's a circle
    resizeMode: "cover",
  },
  callDetails: {
    flex: 1,
    marginLeft: normalize(10),
  },
  callIcon: {
    padding: normalize(5),
  },
  seperator: {
    height: 1,
    backgroundColor: appColor.lightGrey,
  },
  extraRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-start",
    marginLeft: normalize(8),
  },
  callDuration: {
    fontSize: RFValue(10),
    fontFamily: Fonts.Medium,
    lineHeight: normalize(15),
    color: appColor.greyText,
    marginBottom: 2,
    paddingRight: normalize(8),
  },
  loaderContainer: {
    paddingVertical: 20,
    justifyContent: "center",
    alignItems: "center",
  },
});

export default styles;
