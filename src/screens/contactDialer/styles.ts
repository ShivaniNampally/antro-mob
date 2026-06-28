import { StyleSheet } from "react-native";
import { appColor } from "../../constants/colors";
import { RFValue } from "react-native-responsive-fontsize";
import Fonts from "../../constants/fonts";
import { normalize, WINDOW_WIDTH } from "../../utils/normalize";

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: appColor.white,
    paddingHorizontal: normalize(12),
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginHorizontal: normalize(14),
  },
  backIcon: {
    marginTop: normalize(10),
    marginRight: normalize(12),
  },
  // Search Bar
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: appColor.lightGrey,
    marginRight: normalize(15),
    borderRadius: normalize(30),
    paddingHorizontal: normalize(15),
    marginTop: normalize(20),
    height: normalize(48),
    marginVertical: normalize(10),
    width: "93%",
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
  contactView: {
    backgroundColor: appColor.lighterGrey,
    width: normalize(45),
    height: normalize(45),
    padding: normalize(8),
    borderRadius: normalize(30),
    alignItems: "center",
    justifyContent: "center",
    marginRight: normalize(12),
  },
  contactNumber: {
    fontSize: RFValue(13),
    fontFamily: Fonts.Medium,
    lineHeight: normalize(20),
    color: appColor.greyText,
  },
  dialButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: appColor.primary_light,
    padding: normalize(15),
    margin: normalize(20),
    borderRadius: normalize(8),
  },
  dialText: {
    fontSize: RFValue(15),
    fontFamily: Fonts.SemiBold,
    lineHeight: normalize(20),
    color: appColor.black,
    marginRight: normalize(10),
  },
  seperator: {
    height: 1,
    backgroundColor: appColor.lightGrey,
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

  // dialer-pad
  dialPadContainer: {
    backgroundColor: appColor.lightGrey,
    paddingVertical: normalize(5),
    borderTopWidth: 0.5,
    borderTopColor: appColor.grey,
    position: "absolute",
    bottom: 0,
    width: WINDOW_WIDTH
  },
  dialPadRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginVertical: normalize(8),
  },
  dialPadButton: {
    width: WINDOW_WIDTH / 3.8,
    height: WINDOW_WIDTH / 5.5,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: normalize(50),
    backgroundColor: appColor.white,
  },
  dialPadText: {
    fontSize: RFValue(20),
    lineHeight: normalize(24),
    color: appColor.black,
    fontFamily: Fonts.SemiBold,
  },
  callButton: {
    backgroundColor: appColor.green,
  },
});

export default styles;
