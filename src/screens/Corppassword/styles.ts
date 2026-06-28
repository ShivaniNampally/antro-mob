import { StyleSheet } from "react-native";
import { RFValue } from "react-native-responsive-fontsize";
import { appColor } from "../../constants/colors";
import { normalize, WINDOW_WIDTH } from "../../utils/normalize";
import Fonts from "../../constants/fonts";

export const styles = StyleSheet.create({
  container: {
    backgroundColor: appColor.bgColor,
    flex: 1,
    paddingHorizontal: normalize(10),
  },
  flex: { flex: 1, alignItems: "center", justifyContent: "center" },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    width: WINDOW_WIDTH / 1.2,
  },
  input: {
    flex: 1,
    paddingRight: normalize(0),
    height: normalize(50),
    borderRadius: normalize(16),
    marginBottom: normalize(20),
  },
  iconContainer: {
    position: "absolute",
    right: "5%",
    paddingBottom: normalize(15),
  },
  button: {
    width: WINDOW_WIDTH / 1.2,
    alignSelf: "center",
  },
  errorText: {
    color: appColor.red,
    fontSize: RFValue(12),
    fontFamily: Fonts.Regular,
    lineHeight: normalize(15),
    paddingTop: normalize(15),
    alignSelf: "flex-start",
    paddingLeft: normalize(25),
  },
  outlineStyle: { borderRadius: normalize(16) },
});
