import { Dimensions, StyleSheet } from "react-native";
import { appColor } from "../../constants/colors";
import { RFValue } from "react-native-responsive-fontsize";
import Fonts from "../../constants/fonts";
import { normalize } from "../../utils/normalize";

const { height, width } = Dimensions.get("window");

export const styles = StyleSheet.create({
  safeAreaMain: {
    flex: 1,
  },
  container: {
    flex: 1,
    backgroundColor: appColor.bgColor,
  },
  header: {
    width: "100%",
    height: normalize(60),
    backgroundColor: appColor.bgColor,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: normalize(16),
    elevation: normalize(5),
    shadowColor: appColor.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.8,
    shadowRadius: 2,
  },
  backButton: {
    justifyContent: "center",
    alignItems: "center",
    width: normalize(40),
    height: normalize(40),
  },
  headerTitle: {
    color: appColor.black,
    fontSize: RFValue(16),
    fontFamily: Fonts.Bold,
    paddingLeft: normalize(10),
    lineHeight: normalize(21),
    marginLeft: normalize(10),
  },
  webViewContainer: {
    flex: 1,
    width: width,
    height: height,
  },
});
