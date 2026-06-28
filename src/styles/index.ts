import { StyleSheet } from "react-native";
import { normalize } from "../utils/normalize";

export const appStyles = StyleSheet.create({
  marginTop: {
    marginTop: normalize(40),
    paddingHorizontal: normalize(20),
  },
  marginRightSvg: {
    marginRight: 8, // or any value that fits your design
  },
});
