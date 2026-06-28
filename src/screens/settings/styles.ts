import { StyleSheet } from "react-native";
import { appColor } from "../../constants/colors";
import { normalize } from "../../utils/normalize";
import Fonts from "../../constants/fonts";
import { RFValue } from "react-native-responsive-fontsize";

export default StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: appColor.bgColor,
    paddingBottom: normalize(10),
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingStart: normalize(20),
    marginVertical: normalize(10),
    backgroundColor: appColor.white,
    marginHorizontal: normalize(16),
    paddingVertical: normalize(12),
    borderRadius: normalize(12),
  },
  scrollview: {
    marginTop: normalize(30),
    paddingHorizontal: normalize(16),
  },
  itemLeft: {
    flex: 2,
    flexDirection: "row",
    alignItems: "center",
  },

  itemRight: {
    flex: 0.7,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    paddingEnd: normalize(20),
  },
  logoutModal: {
    width: "100%",
    alignSelf: "center",
    borderRadius: normalize(8),
    padding: normalize(12),
    paddingBottom: normalize(20),
    justifyContent: "center",
  },
  title: {
    fontFamily: Fonts.SemiBold,
    fontSize: RFValue(18),
    lineHeight: normalize(24),
    color: appColor.black,
    paddingTop: normalize(15),
    paddingHorizontal: normalize(16),
    textAlign: "center",
  },
  labelView: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: normalize(70),
    paddingHorizontal: normalize(12),
  },
  warningBtn: {
    width: "45%",
    borderColor: appColor.new_light,
    borderWidth: 0.8,
    alignItems: "center",
    justifyContent: "center",
    height: normalize(52),
    backgroundColor: appColor.white,
    borderRadius: normalize(8),
    paddingHorizontal: normalize(15),
    marginTop: normalize(26),
    alignSelf: "center",
  },
  btnLabel: {
    fontFamily: Fonts.SemiBold,
    fontSize: RFValue(16),
    lineHeight: normalize(24),
    color: appColor.black,
    paddingHorizontal: normalize(16),
    textAlign: "center",
  },

  settingToggleView: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: normalize(20),
    marginVertical: normalize(10),
    backgroundColor: appColor.white,
    marginHorizontal: normalize(16),
    paddingVertical: normalize(18),
    borderRadius: normalize(12),
    shadowColor: appColor.smoke_white,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: normalize(8),
  },
  Icon: {
    marginRight: normalize(10),
  },
  logoutIcon: {
    transform: [{ rotate: "180deg" }],
    marginRight: normalize(10),
  },
  padding: {
    paddingLeft: normalize(15),
  },
});
