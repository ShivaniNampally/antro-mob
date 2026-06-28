import { StyleSheet } from "react-native";
import normalize from "react-native-normalize";

import { appColor } from "../../../constants/colors";
import { WINDOW_HEIGHT, WINDOW_WIDTH } from "../../../utils/normalize";

export const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: appColor.bgColor,
    paddingVertical: normalize(24),
  },

  skeletonContainer: {
    width: WINDOW_WIDTH * 0.85,
    height: WINDOW_HEIGHT * 0.75,
    alignItems: "center",
    alignSelf: "center",
    borderRadius: normalize(20),
    marginTop: normalize(80),
    borderWidth: normalize(3),
    paddingHorizontal: normalize(16),
    paddingBottom: normalize(20),
    flexGrow: 1,
    borderColor: appColor.profileCardBorder,
  },

  imageContainer: {
    alignItems: "center",
    position: "absolute",
    top: normalize(-50),
  },
  imageSkeleton: {
    width: normalize(100),
    height: normalize(100),
    borderRadius: normalize(50),
  },

  textContainer: {
    width: "80%",
    justifyContent: "center",
    alignItems: "center",
    marginTop: normalize(60),
    marginBottom: normalize(24),
  },
  nameSkeleton: {
    width: "70%",
    height: normalize(20),
    marginBottom: normalize(8),
    borderRadius: normalize(10),
  },
  designationSkeleton: {
    width: "60%",
    height: normalize(16),
    borderRadius: normalize(10),
    marginBottom: normalize(20),
  },

  contactContainer: {
    width: "80%",
    marginBottom: normalize(16),
    height: normalize(16),
    justifyContent: "center",
    alignItems: "center",
  },
  emailSkeleton: {
    width: "100%",
    height: normalize(12),
    marginBottom: normalize(8),
    borderRadius: normalize(10),
  },
  phoneSkeleton: {
    width: "80%",
    height: normalize(12),
    borderRadius: normalize(10),
  },
});
