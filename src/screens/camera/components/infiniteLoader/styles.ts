import { StyleSheet } from "react-native";
import { normalize } from "../../../../utils/normalize";
import { appColor } from "../../../../constants/colors";

export const styles = StyleSheet.create({
  skeletonWrapper: {
    height: normalize(10),
    width: "100%",
    borderRadius: normalize(10),
    backgroundColor: appColor.skeletonGray,
    overflow: "hidden",
    position: "relative",
  },
  skeleton: {
    height: "100%",
    width: "50%",
    backgroundColor: appColor.dark_primary,
    borderRadius: normalize(8),
  },
});
