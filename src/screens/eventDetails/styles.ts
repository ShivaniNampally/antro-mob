import { RFValue } from "react-native-responsive-fontsize";
import { appColor } from "../../constants/colors";
import { Fonts } from "../../constants/fonts";
import { normalize } from "../../utils/normalize";
import { Dimensions, StyleSheet } from "react-native";
const screenHeight = Dimensions.get("window").height;
export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: appColor.white,
  },
  header: { color: appColor.white, paddingTop: normalize(15) },
  imageContainer: {
    height: screenHeight * 0.25,
    width: "100%",
  },
  gradientOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  eventImage: {
    height: "100%",
    width: "100%",
    resizeMode: "cover",
    justifyContent: "center",
    alignItems: "center",
  },
  aboutTitle: {
    color: appColor.black,
    fontSize: RFValue(14),
    fontFamily: Fonts.Bold,
    lineHeight: normalize(20),
    paddingVertical: normalize(15),
  },
  descriptionText: {
    color: appColor.black,
    fontSize: RFValue(12),
    fontFamily: Fonts.SemiBold,
    lineHeight: normalize(20),
    paddingBottom: normalize(20),
  },
  detailsContainer: {
    padding: normalize(20),
    backgroundColor: appColor.white,
  },
  titleContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    width: "70%",
  },

  titleWrapper: {
    flex: 1, // Allow the title to take available space
    marginRight: normalize(10), // Space between title and price container
  },

  eventTitle: {
    fontSize: RFValue(18),
    fontFamily: Fonts.Bold,
    color: appColor.black,
    lineHeight: normalize(30),
    paddingRight: normalize(10),
    paddingLeft: normalize(10),
  },

  priceContainer: {
    position: "absolute",
    right: -100,
    flexDirection: "row",
  },

  iconPriceContainer: {
    alignItems: "center",
    marginRight: normalize(5), // Space between icon and price
  },

  eventPrice: {
    fontSize: RFValue(12),
    color: appColor.grey,
    fontFamily: Fonts.SemiBold,
    lineHeight: normalize(20),
    paddingTop: normalize(5),
    paddingRight: normalize(10),
  },

  dateContainer: {
    padding: normalize(7),
    borderRadius: normalize(5),
    alignItems: "center",
    justifyContent: "center",
    height: normalize(50),
    width: normalize(55),
  },

  dateText: {
    fontSize: RFValue(14),
    color: appColor.white,
    fontFamily: Fonts.Bold,
    lineHeight: normalize(20),
  },

  monthText: {
    fontSize: RFValue(14),
    color: appColor.white,
    fontFamily: Fonts.Bold,
    lineHeight: normalize(20),
  },
  organizerContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: normalize(10),
    paddingLeft: normalize(5),
    marginTop: normalize(10),
  },
  organizerImage: {
    width: normalize(30),
    height: normalize(30),
    borderRadius: normalize(15),
    marginRight: normalize(10),
  },
  organizerDetails: {
    flexDirection: "column",
  },
  organizerName: {
    fontSize: RFValue(12),
    fontFamily: Fonts.SemiBold,
    color: appColor.greyText,
  },
  CreateEventDate: {
    fontSize: RFValue(12),
    color: appColor.greyText,
    fontFamily: Fonts.SemiBold,
    lineHeight: normalize(20),
  },
  eventDate: {
    fontSize: RFValue(12),
    color: appColor.black,
    fontFamily: Fonts.SemiBold,
    lineHeight: normalize(20),
    paddingHorizontal: normalize(15),
  },
  iconRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: normalize(5),
    paddingLeft: normalize(10),
    paddingBottom: normalize(10),
  },
  eventLocation: {
    fontSize: RFValue(12),
    color: appColor.greyText,
    fontFamily: Fonts.Regular,
    lineHeight: normalize(20),
    paddingHorizontal: normalize(10),
    marginRight: normalize(10),
  },
  tabsContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    borderBottomWidth: 1,
    borderBottomColor: appColor.lightGrey,
    backgroundColor: appColor.white,
  },
  tabButton: {
    paddingVertical: normalize(10),
  },
  selectedTab: {
    borderBottomWidth: 2,
    borderBottomColor: appColor.primary,
  },
  tabText: {
    fontSize: RFValue(16),
    color: appColor.black,
    fontFamily: Fonts.Bold,
  },
  selectedTabText: {
    color: appColor.primary,
    fontWeight: "bold",
  },
  tabContent: {
    padding: normalize(10),
  },

  memberContainer: { flexDirection: "row", alignItems: "center" },
  memberTitle: {
    fontSize: RFValue(14),
    fontFamily: Fonts.Bold,
    color: appColor.black,
    paddingVertical: normalize(15),
  },
  memberName: {
    fontSize: RFValue(14),
    fontFamily: Fonts.SemiBold,
    color: appColor.black,
    paddingBottom: normalize(20),
  },
  memberItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: normalize(12),
    paddingRight: normalize(20),
  },
  profileImage: {
    width: normalize(40),
    height: normalize(40),
    borderRadius: normalize(20),
    marginRight: normalize(10),
  },
  attachmentItem: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: normalize(10),
  },
  attachmentText: {
    marginLeft: normalize(5),
    fontSize: RFValue(14),
    color: appColor.black,
    fontFamily: Fonts.Bold,
    lineHeight: normalize(20),
    paddingBottom: normalize(5),
    paddingRight: normalize(20),
  },
  attachmentSubText: {
    paddingHorizontal: normalize(7),
    fontSize: RFValue(10),
    color: appColor.greyText,
    fontFamily: Fonts.SemiBold,
    lineHeight: normalize(20),
    paddingRight: normalize(20),
  },
  modalContainer: {
    flex: 1,
    justifyContent: "flex-end",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  modalContent: {
    width: "100%",
    padding: normalize(20),
    backgroundColor: appColor.bgColor,
    borderRadius: normalize(10),
    alignItems: "center",
  },
  modalTitle: {
    fontSize: RFValue(18),
    textAlign: "center",
    color: appColor.black,
    lineHeight: normalize(25),
    fontFamily: Fonts.Bold,
  },
  modalText: {
    marginTop: normalize(10),
    fontSize: RFValue(12),
    textAlign: "center",
    color: appColor.black,
    lineHeight: normalize(20),
    fontFamily: Fonts.Regular,
  },

  RemoveButton: {
    backgroundColor: appColor.red,
    marginVertical: normalize(12),
    justifyContent: "center",
    alignItems: "center",
    borderRadius: normalize(16),
    height: normalize(52),
    width: "100%",
  },
  cancelButton: {
    backgroundColor: appColor.grey,
    marginVertical: normalize(12),
    justifyContent: "center",
    alignItems: "center",
    borderRadius: normalize(16),
    height: normalize(52),
    width: "100%",
  },
  okButtonText: {
    backgroundColor: appColor.grey,
    paddingHorizontal: normalize(0),
  },
  boldText: {
    fontFamily: Fonts.Bold,
    lineHeight: normalize(20),
    color: appColor.black,
  },
  calendarIcon: { marginHorizontal: normalize(5) },
  noAttachmentsMessage: {
    textAlign: "center",
    color: appColor.grey,
    marginVertical: normalize(20),
  },
  buttonText: {
    color: appColor.white,
    fontSize: RFValue(14),
    lineHeight: normalize(20),
    fontFamily: Fonts.SemiBold,
  },
  locationIcon: { marginHorizontal: normalize(8), paddingRight: normalize(5) },
  attachementtContainer: {
    paddingHorizontal: normalize(10),
    paddingRight: normalize(45),
  },
  padding: { paddingBottom: normalize(20) },
});
