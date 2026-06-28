import { StyleSheet } from "react-native";
import { appColor } from "../../../constants/colors";
import { normalize, WINDOW_WIDTH } from "../../../utils/normalize";

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: appColor.bgColor,
    paddingVertical: normalize(24),
    justifyContent: "center",
    alignItems: "center",
  },
  card: {
    width: WINDOW_WIDTH * 0.9,
    height: normalize(200),
    borderRadius: normalize(16),
    padding: normalize(16),
    marginBottom: normalize(20),
    borderWidth: 0.9,
    backgroundColor: appColor.smoke_white,
    borderColor: appColor.profileCardBorder,
  },
  rowContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: normalize(10),
  },
  profileImage: {
    width: normalize(50),
    height: normalize(50),
    borderRadius: normalize(25),
    marginRight: normalize(12),
  },
  textContainer: {
    flex: 1,
  },
  nameLine: {
    width: "50%",
    height: normalize(15),
    borderRadius: normalize(10),
    marginBottom: normalize(15),
  },
  infoLine: {
    width: "30%",
    height: normalize(15),
    borderRadius: normalize(10),
  },
  detailsContainer: {
    marginTop: normalize(30),
  },
  contactRow: {
    width: "80%",
    height: normalize(15),
    borderRadius: normalize(10),
    marginBottom: normalize(20),
  },
  phoneRow: {
    width: "50%",
    height: normalize(15),
    borderRadius: normalize(10),
    marginBottom: normalize(15),
  },
});
