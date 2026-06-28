import { StyleSheet } from "react-native";
import { appColor } from "../../constants/colors";
import { WINDOW_WIDTH, normalize } from "../../utils/normalize";

const imageSize = WINDOW_WIDTH / 1.12;
const borderRadius = imageSize / 2;

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: appColor.bgColor,
  },
  mainProfileImage: {
    width: imageSize,
    height: imageSize,
    borderRadius: borderRadius,
    marginTop: "-20%",
    borderWidth: normalize(3),
    borderColor: appColor.boderColor,
  },
  centerView: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  closeView: {
    flexDirection: "row",
    justifyContent: "flex-end",
    margin: normalize(16),
  },
});
