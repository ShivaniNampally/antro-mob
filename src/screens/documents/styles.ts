import { StyleSheet } from "react-native";
import { appColor } from "../../constants/colors";
import { normalize } from "../../utils/normalize";
import Fonts from "../../constants/fonts";
import { RFValue } from "react-native-responsive-fontsize";

export default StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: appColor.bgColor,
  },
  flexContainer: { flex: 1 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingStart: normalize(20),
    marginTop: normalize(40),
    backgroundColor: appColor.white,
    marginHorizontal: normalize(16),
    paddingVertical: normalize(12),
    borderRadius: normalize(12),
    shadowColor: appColor.smoke_white,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: normalize(8),
  },
  scrollview: {
    marginTop: normalize(18),
  },
  sectionList: { paddingHorizontal: normalize(16) },
  itemLeft: {
    flex: 2,
    flexDirection: "row",
    alignItems: "center",
  },
  privacyIconView: {
    backgroundColor: appColor.smoke_white,
  },
  iconView: {
    padding: normalize(7),
    borderRadius: normalize(10),
  },
  itemRight: {
    flex: 0.7,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    paddingEnd: normalize(20),
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    marginTop: "50%",
  },
  emptyLabel: {
    fontSize: normalize(14),
    fontFamily: Fonts.Medium,
    lineHeight: normalize(24),
    color: appColor.black,
    textAlign: "center",
  },
  icon: {
    width: normalize(32),
    height: normalize(32),
  },
  sectionHeader: {
    backgroundColor: appColor.white,
    paddingHorizontal: normalize(12),
    paddingVertical: normalize(18),
    borderRadius: normalize(16),
    marginTop: normalize(5),
  },
  sectionHeaderText: {
    fontFamily: Fonts.SemiBold,
    fontSize: RFValue(16),
    lineHeight: normalize(22),
    color: appColor.black,
    textAlign: "left",
  },
  itemView: {
    flex: 1,
    padding: normalize(30),
    borderBottomWidth: 1,
    backgroundColor: appColor.dark_primary,
    width: "50%",
    height: normalize(150),
    borderRadius: normalize(16),
    borderWidth: 1,
    margin: normalize(12),
    alignItems: "center",
    justifyContent: "center",
  },
  fileLabel: {
    fontFamily: Fonts.Medium,
    fontSize: RFValue(14),
    lineHeight: normalize(21),
    color: appColor.black,
  },
  emptyView: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    marginTop: "50%",
  },
  itemContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  item: {
    paddingVertical: normalize(16),
    borderBottomWidth: 0.8,
    borderBottomColor: appColor.smoke_white,
    paddingHorizontal: normalize(12),
  },
  file: {
    fontFamily: Fonts.Medium,
    fontSize: RFValue(14),
    lineHeight: normalize(21),
    color: appColor.black,
    textAlign: "left",
  },
});
