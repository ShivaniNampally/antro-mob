import { RFValue } from "react-native-responsive-fontsize";
import { normalize } from "../../utils/normalize";
import Fonts from "../../constants/fonts";
import { appColor } from "../../constants/colors";
import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: appColor.white,
  },
  title: { fontSize: RFValue(13) },
  scrollViewContent: {
    flexGrow: 1,
    paddingBottom: normalize(70),
  },
  announcementContent: {
    padding: normalize(25),
  },
  announcementTitle: {
    fontSize: RFValue(20),
    fontFamily: Fonts.Bold,
    lineHeight: normalize(30),
    marginBottom: normalize(10),
    color: appColor.black,
  },
  dateContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: normalize(10),
  },
  announcementTime: {
    fontSize: RFValue(12),
    color: appColor.greyText,
    lineHeight: normalize(20),
    paddingLeft: normalize(5),
  },
  authorInfo: {
    flexDirection: "row",
    alignItems: "center",
  },
  profileImage: {
    width: normalize(30),
    height: normalize(30),
    borderRadius: normalize(15),
    marginRight: normalize(10),
  },
  authorName: {
    fontSize: RFValue(14),
    fontFamily: Fonts.SemiBold,
    color: appColor.greyText,
    lineHeight: normalize(20),
  },
  announcementDescription: {
    fontSize: RFValue(14),
    lineHeight: normalize(20),
    color: appColor.greyText,
    marginVertical: normalize(10),
    paddingLeft: normalize(5),
  },
  line: {
    height: 0.4,
    backgroundColor: appColor.grey,
    marginTop: normalize(10),
  },
});
