import { StyleSheet } from "react-native";
import { WINDOW_HEIGHT, WINDOW_WIDTH } from "../../utils/normalize";
import { appColor } from "../../constants/colors";

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: appColor.bgColor,
  },
  iimg: {
    width: WINDOW_WIDTH,
    height: WINDOW_HEIGHT,
  },
  svg: {
    position: "absolute",
    top: 0,
    bottom: 0,
    right: 0,
  },
});
