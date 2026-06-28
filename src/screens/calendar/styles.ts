import { StyleSheet } from "react-native";
import { appColor } from "../../constants/colors";
import normalize from "react-native-normalize";
import { RFValue } from "react-native-responsive-fontsize";
import Fonts from "../../constants/fonts";

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: appColor.bgColor,
  },
  whiteContainer: {
    flex: 1,
    backgroundColor: appColor.white,
    padding: normalize(10),
    marginHorizontal: normalize(20),
    borderRadius: normalize(10),
    elevation: normalize(3),
  },
  title: {
    color: appColor.black,
    fontSize: RFValue(24),
    fontFamily: Fonts.Bold,
    lineHeight: normalize(30),
  },
  welcomeText: {
    fontSize: RFValue(13),
    fontFamily: Fonts.Bold,
    lineHeight: normalize(20),
    color: appColor.greyText,
    marginBottom: normalize(10),
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: normalize(20),
  },
  monthText: {
    fontSize: RFValue(12),
    fontFamily: Fonts.Bold,
    lineHeight: normalize(20),
    color: appColor.black,
  },
  itemContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: normalize(10),
  },
  itemText: {
    fontSize: RFValue(12),
    fontFamily: Fonts.SemiBold,
    lineHeight: normalize(16),
    color: appColor.black,
  },

  dropdown: {
    backgroundColor: appColor.white,
    borderColor: appColor.black,
    elevation: normalize(2),
    borderRadius: normalize(5),
    height: normalize(40),
    paddingHorizontal: normalize(10),
    color: appColor.black,
  },
  selectedContainer: {
    flexDirection: "row",
  },
  selectedText: {
    color: appColor.black,
    paddingRight: normalize(7),
    fontSize: RFValue(12),
    fontFamily: Fonts.SemiBold,
    lineHeight: normalize(16),
  },
  placeholderStyle: {
    color: appColor.black,
    fontSize: RFValue(16),
    fontFamily: Fonts.SemiBold,
    lineHeight: normalize(16),
  },
  eventBlock: {
    padding: normalize(7),
    borderRadius: normalize(5),
    marginHorizontal: normalize(5),
  },
  eventText: {
    color: appColor.white,
    fontSize: RFValue(12),
    fontFamily: Fonts.SemiBold,
    lineHeight: normalize(16),
  },
  emptyText: {
    color: appColor.grey,
    textAlign: "center",
    fontSize: RFValue(14),
    fontFamily: Fonts.SemiBold,
    lineHeight: normalize(16),
  },
  section: {
    marginBottom: normalize(20),
  },
  sectionTitle: {
    fontSize: RFValue(14),
    fontFamily: Fonts.SemiBold,
    lineHeight: normalize(16),
    color: appColor.black,
  },
  meetingContainer: {
    backgroundColor: appColor.white,
    borderRadius: normalize(10),
    padding: normalize(20),
    marginBottom: normalize(20),
    elevation: normalize(5),
    marginHorizontal: normalize(5),
  },
  meetingHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: normalize(30),
  },
  meetingTitle: {
    marginLeft: normalize(5),
    fontFamily: Fonts.Bold,
    lineHeight: normalize(16),
    color: appColor.black,
    fontSize: RFValue(14),
  },

  meetingTime: {
    fontSize: RFValue(12),
    lineHeight: normalize(16),
    fontFamily: Fonts.SemiBold,
    color: appColor.grey,
    paddingLeft: normalize(10),
    marginBottom: normalize(10),
  },
  clientMeeting: {
    marginTop: normalize(10),
    flexDirection: "row",
    marginBottom: normalize(10),
  },
  eventContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: normalize(20),
  },
  eventTime: {
    fontSize: RFValue(12),
    color: appColor.grey,
    lineHeight: normalize(16),
    fontFamily: Fonts.SemiBold,
  },
  meeting: {
    marginRight: normalize(10),
  },
  greenCircle: {
    width: normalize(10),
    height: normalize(10),
    borderRadius: normalize(6),
    backgroundColor: "green",
    marginRight: normalize(8),
  },
  redCircle: {
    width: normalize(10),
    height: normalize(10),
    borderRadius: normalize(6),
    backgroundColor: appColor.red,
    marginRight: normalize(10),
  },
  orangeCircle: {
    width: normalize(10),
    height: normalize(10),
    borderRadius: normalize(6),
    backgroundColor: "orange",
    marginRight: normalize(10),
  },
  greyCircle: {
    width: normalize(10),
    height: normalize(10),
    borderRadius: normalize(6),
    backgroundColor: appColor.darkGray,
    marginRight: normalize(10),
  },
  meetingRow: {
    flexDirection: "row",
    marginLeft: normalize(20),
  },
  titleContainer: {
    flexDirection: "row",
    marginBottom: normalize(10),
  },
});
