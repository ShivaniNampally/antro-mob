import { StyleSheet } from "react-native";
import { normalize } from "../../../utils/normalize";
import { appColor } from "../../../constants/colors";

export const styles = StyleSheet.create({
  container: { flex: 1 },
  view: {
    paddingTop: normalize(16),
    paddingBottom: normalize(24),
    paddingHorizontal: normalize(16),
    shadowRadius: 2,
    shadowOffset: {
      width: 0,
      height: -6,
    },
    shadowOpacity: 1.0,
    shadowColor: appColor.smoke_white,
    elevation: normalize(10),
    borderTopLeftRadius: normalize(18),
    borderTopRightRadius: normalize(18),
  },
  childview: {
    flex: 1,
    paddingHorizontal: normalize(5),
  },
});
