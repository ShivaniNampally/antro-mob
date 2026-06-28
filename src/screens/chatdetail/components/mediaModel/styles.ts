import { StyleSheet } from "react-native";
import { RFValue } from "react-native-responsive-fontsize";
import { normalize, WINDOW_WIDTH } from "../../../../utils/normalize";
import { appColor } from "../../../../constants/colors";
import { Fonts } from "../../../../constants/fonts";

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: normalize(20),
    backgroundColor: appColor.black_bg,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: normalize(16),
  },

  headerTitle: {
    fontSize: RFValue(16),
    fontFamily: Fonts.SemiBold,
    color: appColor.white,
    paddingRight: normalize(20),
  },
  documentInfo: {
    alignItems: "center",
    justifyContent: "center",
    marginBottom: normalize(12),
    height: "80%",
    backgroundColor: appColor.black_light,
    paddingHorizontal: normalize(20),
  },
  documentName: {
    fontSize: RFValue(20),
    lineHeight: normalize(25),
    fontFamily: Fonts.SemiBold,
    color: appColor.white,
  },
  documentSize: {
    fontSize: RFValue(14),
    lineHeight: normalize(20),
    fontFamily: Fonts.SemiBold,
    color: appColor.darkGray,
    paddingTop: normalize(10),
  },
  messageContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  textInput: {
    flex: 1,
    fontSize: RFValue(14),
    lineHeight: normalize(20),
    fontFamily: Fonts.SemiBold,
    color: appColor.white,
    marginLeft: normalize(5),
    backgroundColor: appColor.black_light,
    borderRadius: normalize(20),
    marginRight: normalize(10),
    paddingLeft: normalize(10),
  },
  sendButton: {
    backgroundColor: "#007BFF",
    paddingVertical: normalize(14),
    paddingHorizontal: normalize(14),
    borderRadius: normalize(30),
  },
  sendButtonText: {
    color: appColor.white,
    fontFamily: Fonts.Bold,
  },
  iconContainer: {
    marginBottom: normalize(20),
  },
  iconText: {
    // Style for the icon text (optional)
  },
  documentHeader: {
    justifyContent: "center",
    alignItems: "center",
  },
  groupName: {
    color: appColor.white,
    marginTop: normalize(7),
    fontSize: RFValue(10),
    lineHeight: normalize(20),
    fontFamily: Fonts.SemiBold,
    marginLeft: normalize(5),
    backgroundColor: appColor.black_light,
    borderRadius: normalize(20),
    padding: normalize(7),
  },
  imagePreview: {
    width: WINDOW_WIDTH - 40,
    height: "100%",
  },
});
