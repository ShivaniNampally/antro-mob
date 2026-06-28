import { StyleSheet, Platform } from "react-native";
import { normalize } from "../../utils/normalize";
import { RFValue } from "react-native-responsive-fontsize";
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
    alignItems: "center",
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
  },

  // Header
  header: {
    paddingHorizontal: normalize(20),
    paddingVertical: normalize(20),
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
    fontSize: RFValue(16),
    fontFamily: Fonts.SemiBold,
    lineHeight: normalize(22),
    paddingRight: "35%",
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
    flex: 1,
    marginLeft: normalize(10),
    fontSize: RFValue(15),
    fontFamily: Fonts.SemiBold,
    lineHeight: normalize(20),
  },
  callTime: {
    fontSize: RFValue(12),
    fontFamily: Fonts.Medium,
    lineHeight: normalize(15),
    marginRight: normalize(10),
    color: appColor.disableaGrey,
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
    padding: 16,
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
    borderRadius: normalize(20),
  },
  fallbackAvatar: {
    width: normalize(40),
    height: normalize(40),
    borderRadius: normalize(20),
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
    backgroundColor: appColor.white,
    alignItems: "center",
    justifyContent: "center",
  },
  imageLabel: {
    marginTop: normalize(8),
    fontSize: normalize(14),
    color: appColor.secondaryLabel,
    lineHeight: normalize(20),
    fontFamily: Fonts.SemiBold,
  },
  form: {
    backgroundColor: appColor.bgColor,
    padding: normalize(30),
    borderRadius: normalize(10),
  },
  label: {
    fontSize: normalize(14),
    fontWeight: "500",
    color: "#666",
    marginBottom: normalize(5),
  },
  outlineStyle: { borderRadius: normalize(16) },

  input: {
    height: normalize(52),
    lineHeight: normalize(22),
    marginBottom: normalize(22),
  },
  emailInput: {
    height: normalize(52),
    lineHeight: normalize(22),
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
    color: "#FFFFFF",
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
  },
  center: { alignSelf: "center" },
  red: { color: appColor.red },
  continueButton: {
    width: "100%",
    alignSelf: "center",
    alignItems: "center",
  },
  buttonLabel: {
    fontFamily: Fonts.SemiBold,
    fontSize: RFValue(14),
    lineHeight: normalize(20),
    color: appColor.white,
  },
});

export default styles;
