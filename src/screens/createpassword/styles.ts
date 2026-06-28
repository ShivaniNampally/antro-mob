import { StyleSheet } from "react-native";
import { normalize } from "../../utils/normalize";
import { appColor } from "../../constants/colors";
import { RFValue } from "react-native-responsive-fontsize";
import Fonts from "../../constants/fonts";

export const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  modalContent: {
    width: "90%",
    padding: normalize(20),
    backgroundColor: appColor.white,
    borderRadius: normalize(10),
    alignItems: "center",
  },
  title: {
    fontSize: RFValue(18),
    lineHeight: normalize(24),
    fontFamily: Fonts.Bold,
    color: appColor.black,
    paddingBottom: normalize(10),
  },
  info: {
    fontSize: 14,
    lineHeight: normalize(20),
    fontFamily: Fonts.Regular,
    color: appColor.black,
    paddingBottom: normalize(16),
    textAlign: "center",
  },
  inputContainer: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    marginBottom: normalize(10),
  },
  input: {
    flex: 1,
    padding: normalize(10),
    borderWidth: 1,
    borderColor: appColor.grey,
    borderRadius: normalize(5),
    color: appColor.black,
  },
  eyeIcon: {
    position: "absolute",
    right: 10,
    top: 12,
  },
  error: {
    color: appColor.red,
    marginBottom: normalize(5),
    fontSize: RFValue(10),
    lineHeight: normalize(20),
    fontFamily: Fonts.Regular,
  },
  cancelButton: {
    marginTop: normalize(10),
  },
});