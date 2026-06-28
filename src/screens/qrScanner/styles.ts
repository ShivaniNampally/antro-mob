import { StyleSheet } from "react-native";
import { RFValue } from "react-native-responsive-fontsize";
import { normalize } from "../../utils/normalize";
import { appColor } from "../../constants/colors";
import Fonts from "../../constants/fonts";

export default StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  cameraContainer: {
    flex: 1,
    width: "100%",
  },
  headerView: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingRight: normalize(25),
  },
  headerIcon: { color: appColor.white },
  cameraView: { flex: 1 },
  flashButton: {
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    borderRadius: normalize(40),
    marginTop: normalize(18),
  },
  qrCodeTextContainer: {
    bottom: "24%",
    backgroundColor: "transparent",
  },
  qrCodeText: {
    fontSize: normalize(15),
    lineHeight: normalize(20),
    color: appColor.white,
    textAlign: "center",
    fontFamily: Fonts.Regular,
  },
  imageContainer: {
    alignItems: "center",
    justifyContent: "center",
    marginTop: normalize(120),
  },
  skeleton: {
    width: normalize(320),
    height: normalize(320),
    alignSelf: "center",
  },
  lightTransparentArea: {
    width: normalize(320),
    height: normalize(320),
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    borderRadius: normalize(16),
    alignSelf: "center",
  },
  bottom: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: normalize(28),
  },
  powerByLabel: {
    fontSize: RFValue(10),
    fontFamily: Fonts.Regular,
    alignSelf: "center",
    lineHeight: normalize(20),
    color: appColor.white,
  },
  logo: {
    width: normalize(80),
    height: normalize(30),
  },
  blurOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0, 0, 0, 0.7)",
    opacity: 0.7,
  },
  clearCenter: {
    position: "absolute",
    top: "25%",
    left: "10%",
    width: "80%",
    height: "50%",
    backgroundColor: "transparent",
  },
  bottomViewContainer: {
    position: "absolute",
    bottom: 0,
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
    paddingBottom: normalize(20),
    backgroundColor: "transparent",
  },
});
