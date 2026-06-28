import { StyleSheet } from "react-native";
import { appColor } from "../../../constants/colors";
import { normalize } from "../../../utils/normalize";

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: appColor.bgColor,
    paddingHorizontal: normalize(20),
  },
  skeletonContainer: {
    marginTop: normalize(20),
  },
  imageSkeleton: {
    width: normalize(140),
    height: normalize(140),
    borderRadius: normalize(80),
    alignSelf: "center",
    marginBottom: normalize(30),
  },
  skeletonTextInputContainer: {
    width: "100%",
  },
  margin: { marginTop: normalize(50) },
  textInputSkeleton: {
    width: "100%",
    height: normalize(50),
    borderRadius: normalize(8),
    marginBottom: normalize(30),
  },
});
