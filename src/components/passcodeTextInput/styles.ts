import { StyleSheet } from "react-native";
import { appColor } from "../../constants/colors";
import { normalize } from "../../utils/normalize";

export const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    width: "80%",
  },
  textInput: {
    backgroundColor: appColor.grey,
    marginHorizontal: 2,
    width: normalize(10),
    height: normalize(10),
    borderRadius: normalize(5),
  },
  filledDot: {
    backgroundColor: appColor.white,
  },
});
