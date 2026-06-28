import { StyleSheet } from "react-native";
import normalize from "react-native-normalize";
import { appColor } from "../../constants/colors";

export const styles = StyleSheet.create({
  container: {
    width: "100%",
  },
  bottomSheetMainView: {
    width: "100%",
    borderTopLeftRadius: normalize(16),
    borderTopRightRadius: normalize(16),
    padding: normalize(15),
  },
  ActionSheetStyle: { backgroundColor: "rgba(30, 30, 30, 0.9)" },
  actionSheet:{
    backgroundColor:appColor.bgColor
  }
});
