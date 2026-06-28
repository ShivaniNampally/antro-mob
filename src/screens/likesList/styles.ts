import { StyleSheet } from "react-native";
import { WINDOW_HEIGHT, WINDOW_WIDTH, normalize } from "../../utils/normalize";
import { appColor } from "../../constants/colors";
import Fonts from "../../constants/fonts";
import { RFValue } from "react-native-responsive-fontsize";

export const styles = StyleSheet.create({
  safeAreaMain: {
    flex: 1,
    paddingHorizontal: normalize(20),
    backgroundColor: appColor.bgColor,
  },

  userListContent: {
    paddingTop: normalize(16),
  },
  userItemContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: normalize(12),
    paddingHorizontal: normalize(16),
    borderRadius: normalize(8),
    marginBottom: normalize(10),
    borderBottomWidth: 0.3,
    borderColor: appColor.secondaryLabel,
  },
  noBorder: {
    borderBottomWidth: 0,
  },

  userImage: {
    height: WINDOW_HEIGHT * 0.08,
    width: WINDOW_HEIGHT * 0.08,
    borderRadius: (WINDOW_HEIGHT * 0.08) / 2,
    marginRight: normalize(12),
  },
  icon: {
    marginRight: normalize(12),
  },
  userTextContainer: {
    flex: 1,
    justifyContent: "center",
  },
  userNameText: {
    fontFamily: Fonts.SemiBold,
    fontSize: RFValue(14),
    lineHeight: normalize(20),
    color: appColor.black,
  },
  userEmailText: {
    fontFamily: Fonts.Regular,
    fontSize: RFValue(12),
    lineHeight: normalize(18),
    color: appColor.darkGray,
  },
});
