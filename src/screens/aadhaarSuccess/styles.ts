import { Dimensions, StyleSheet } from "react-native";
import { normalize } from "../../utils/normalize";
import { appColor } from "../../constants/colors";
import { RFValue } from "react-native-responsive-fontsize";
import Fonts from "../../constants/fonts";
import { SCREEN_HEIGHT } from "react-native-normalize";

const { width } = Dimensions.get("window");

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: appColor.bgColor,
    alignItems: "center",
    justifyContent: "center",
    padding: normalize(20),
  },

  userFrameContainer: {
    justifyContent: "center",
    alignItems: "center",
    marginBottom: normalize(30),
  },

  userFrame: {
    position: "relative",
    alignSelf: "center",
    justifyContent: "center",
    alignItems: "center",
  },
  profileWrapper: {
    position: "absolute",
    top: SCREEN_HEIGHT * 0.045,
    left: "-2%",
    right: 0,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 2,
  },

  image: {
    width: normalize(135),
    height: normalize(135),
    borderRadius: normalize(70),
    borderWidth: normalize(5),
    borderColor: appColor.green,
  },

  circle: {
    width: normalize(40),
    height: normalize(40),
    borderRadius: normalize(20),
    backgroundColor: appColor.green,
    justifyContent: "center",
    alignItems: "center",
    position: "absolute",
    bottom: 0,
    left: width * 0.389,
    zIndex: 3,
  },

  profileInFrame: {
    position: "absolute",
    top: "22%",
    alignSelf: "center",
    justifyContent: "center",
    alignItems: "center",
  },

  title: {
    fontSize: RFValue(18),
    fontFamily: Fonts.Bold,
    color: appColor.dark_primary,
    paddingVertical: normalize(12),
    textAlign: "center",
    lineHeight: normalize(28),
  },

  subtitle: {
    fontSize: RFValue(13),
    color: appColor.secondaryLabel,
    textAlign: "center",
    paddingBottom: normalize(20),
    fontFamily: Fonts.SemiBold,
    paddingHorizontal: normalize(15),
    lineHeight: normalize(18),
  },

  button: {
    width: width * 0.82,
  },

  buttonContent: {
    flexDirection: "row",
    alignItems: "center",
  },

  buttonText: {
    color: appColor.white,
    fontSize: RFValue(16),
    fontFamily: Fonts.SemiBold,
    lineHeight: normalize(22),
  },

  icon: {
    marginLeft: normalize(8),
  },
});
