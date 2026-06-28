import { StyleSheet } from "react-native";
import { WINDOW_WIDTH, normalize } from "../../utils/normalize";
import Fonts from "../../constants/fonts";
import { appColor } from "../../constants/colors";
import { RFValue } from "react-native-responsive-fontsize";

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: appColor.bgColor,
  },
  scrollContent: {
    padding: normalize(20),
    paddingBottom: normalize(40),
  },
  topContainer: {
    alignItems: "center",
    marginBottom: normalize(16),
    paddingTop: normalize(12),
    paddingHorizontal: normalize(10),
  },
  logoCircle: {
    width: normalize(78),
    height: normalize(78),
    borderRadius: normalize(39),
    backgroundColor: appColor.white,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: normalize(12),
    shadowColor: appColor.smoke_white,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
  logoImage: {
    width: normalize(48),
    height: normalize(48),
    resizeMode: "contain",
  },
  screenTitle: {
    fontSize: RFValue(18),
    lineHeight: normalize(28),
    fontFamily: Fonts.Bold,
    color: appColor.darkLabel,
    paddingBottom: normalize(6),
  },
  screenSubtitle: {
    fontSize: RFValue(14),
    lineHeight: normalize(20),
    fontFamily: Fonts.SemiBold,
    color: appColor.secondaryLabel,
    textAlign: "center",
    paddingHorizontal: normalize(20),
  },

  // generic card
  card: {
    backgroundColor: appColor.white,
    borderRadius: normalize(12),
    padding: normalize(16),
    marginBottom: normalize(16),
    shadowColor: appColor.smoke_white,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
  inputRowContainer: {
    flexDirection: "row",
    alignItems: "center",
    position: "relative",
  },

  iconWrapper: {
    position: "absolute",
    right: normalize(14),
    top: normalize(10),
    zIndex: 2,
  },
  verifiedHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: normalize(10),
  },

  verifiedTitle: {
    fontSize: RFValue(13),
    lineHeight: normalize(21),
    fontFamily: Fonts.SemiBold,
    color: appColor.darkLabel,
    paddingLeft: normalize(10),
  },
  verifiedRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: normalize(8),
  },
  icon: {
    marginRight: normalize(5),
  },
  verifiedLabel: {
    color: appColor.secondaryLabel,
    fontFamily: Fonts.Regular,
  },
  verifiedValue: {
    color: appColor.darkLabel,
    fontFamily: Fonts.SemiBold,
    lineHeight: normalize(19),
    fontSize: RFValue(11.5),
    paddingLeft: normalize(10),
    paddingTop: normalize(6),
  },

  // Profile
  profileHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  profileHeaderTitle: {
    fontSize: RFValue(15),
    fontFamily: Fonts.SemiBold,
    color: appColor.darkLabel,
    lineHeight: normalize(23),
  },
  autoFilledBadge: {
    paddingHorizontal: normalize(8),
    paddingVertical: normalize(4),
    borderRadius: normalize(16),
  },
  autoFilledText: {
    fontSize: RFValue(11),
    color: appColor.secondaryLabel,
  },
  profileRow: {
    flexDirection: "row",
    marginTop: normalize(16),
    alignItems: "center",
  },
  avatarWrap: {
    width: normalize(78),
    height: normalize(78),
    borderRadius: normalize(39),
    overflow: "hidden",
    marginRight: normalize(12),
    justifyContent: "center",
    alignItems: "center",
  },
  avatar: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },
  avatarBadge: {
    position: "absolute",
    right: normalize(8),
    bottom: normalize(12),
  },
  profileInfo: {
    flex: 1,
  },
  nameText: {
    fontSize: RFValue(15),
    fontFamily: Fonts.Bold,
    color: appColor.darkLabel,
    lineHeight: normalize(22),
  },
  memberText: {
    fontSize: RFValue(13),
    fontFamily: Fonts.Regular,
    color: appColor.secondaryLabel,
    lineHeight: normalize(21),
    paddingTop: normalize(4),
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingTop: normalize(5),
  },
  metaIcon: {
    paddingRight: normalize(6),
  },
  metaText: {
    color: appColor.secondaryLabel,
    fontFamily: Fonts.Regular,
    fontSize: RFValue(11),
    lineHeight: normalize(19),
  },

  infoBox: {
    backgroundColor: appColor.MeetingIconBgColor,
    borderRadius: normalize(10),
    padding: normalize(12),
    marginTop: normalize(12),
  },
  infoBoxSmall: {
    marginTop: normalize(12),
  },
  infoLabel: {
    fontFamily: Fonts.SemiBold,
    color: appColor.secondaryLabel,
    fontSize: RFValue(11),
    paddingBottom: normalize(6),
  },
  infoValue: {
    fontFamily: Fonts.Regular,
    color: appColor.darkLabel,
    fontSize: RFValue(12),
    lineHeight: normalize(20),
  },
  helperText: {
    fontSize: RFValue(11),
    color: appColor.secondaryLabel,
    lineHeight: normalize(19),
    fontFamily: Fonts.Regular,
    paddingTop: normalize(12),
  },

  // Health
  healthCard: {
    paddingBottom: normalize(18),
  },
  healthHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: normalize(8),
  },
  healthTitle: {
    fontSize: RFValue(14),
    fontFamily: Fonts.SemiBold,
    color: appColor.darkLabel,
    lineHeight: normalize(22),
    paddingBottom: normalize(7),
  },

  sectionLabel: {
    fontSize: RFValue(13),
    fontFamily: Fonts.SemiBold,
    color: appColor.darkLabel,
    lineHeight: normalize(21),
    paddingBottom: normalize(10),
  },

  checkRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginBottom: normalize(10),
  },

  checkItem: {
    flexDirection: "row",
    alignItems: "center",
    width: "48%",
    marginBottom: normalize(12),
  },

  checkbox: {
    width: normalize(20),
    height: normalize(20),
    borderRadius: normalize(4),
    borderWidth: 1,
    borderColor: appColor.disableaGrey,
    marginRight: normalize(8),
    alignItems: "center",
    justifyContent: "center",
  },

  checkboxChecked: {
    backgroundColor: appColor.primary_new,
    borderColor: appColor.primary_new,
  },
  checkboxTick: {
    width: normalize(10),
    height: normalize(10),
    backgroundColor: appColor.white,
    borderRadius: normalize(2),
  },

  checkLabel: {
    fontFamily: Fonts.Regular,
    color: appColor.darkLabel,
    flexShrink: 1,
  },

  input: {
    backgroundColor: appColor.white,
    paddingHorizontal: normalize(4),
    fontFamily: Fonts.Regular,
    fontSize: RFValue(12),
    lineHeight: normalize(20),
    height: normalize(40),
    marginBottom: normalize(10),
    width: "100%",
  },
  inputOutline: {
    borderRadius: normalize(12),
  },
  radioRow: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: normalize(8),
  },
  radioItem: {
    flexDirection: "row",
    alignItems: "center",
    marginRight: normalize(24),
  },
  radio: {
    width: normalize(18),
    height: normalize(18),
    borderRadius: normalize(9),
    borderWidth: 1,
    borderColor: appColor.disableaGrey,
    marginRight: normalize(8),
  },
  radioChecked: {
    backgroundColor: appColor.primary_new,
    borderColor: appColor.primary_new,
  },
  radioLabel: {
    fontFamily: Fonts.Regular,
    color: appColor.darkLabel,
    lineHeight: normalize(20),
    fontSize: RFValue(12),
  },

  // Programs
  programsTitle: {
    fontFamily: Fonts.SemiBold,
    fontSize: RFValue(14),
    color: appColor.darkLabel,
    lineHeight: normalize(22),
    paddingBottom: normalize(12),
  },
  programsHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingBottom: normalize(8),
  },
  programsCol: {
    flex: 1,
    color: appColor.secondaryLabel,
    fontFamily: Fonts.SemiBold,
    lineHeight: normalize(19),
    fontSize: RFValue(11.5),
  },
  programRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: normalize(12),
  },
  programLabel: {
    flex: 1.2,
    color: appColor.darkLabel,
    fontFamily: Fonts.Regular,
    lineHeight: normalize(19),
    fontSize: RFValue(11.5),
  },
  programInput: {
    flex: 1,
    marginHorizontal: normalize(6),
    backgroundColor: appColor.white,
    fontFamily: Fonts.Regular,
    fontSize: RFValue(11),
    lineHeight: normalize(22),
    height: normalize(40),
    marginBottom: normalize(10),
  },

  teacherBox: {
    marginTop: normalize(6),
    backgroundColor: appColor.userIconBgColor,
    padding: normalize(12),
    borderRadius: normalize(8),
  },
  teacherRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  teacherLabel: {
    fontFamily: Fonts.Regular,
    color: appColor.darkLabel,
    lineHeight: normalize(20),
    fontSize: RFValue(12),
    width: normalize(100),
    paddingBottom: normalize(10),
  },
  teacherCheckboxRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  teacherCheckItem: {
    flexDirection: "row",
    alignItems: "center",
  },
  teacherCheckLabel: {
    paddingLeft: normalize(6),
    fontFamily: Fonts.Regular,
    color: appColor.darkLabel,
    lineHeight: normalize(20),
    fontSize: RFValue(12),
    width: normalize(50),
  },
  teacherCodeRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: normalize(12),
    width: "100%",
  },

  teacherCodeLabel: {
    fontFamily: Fonts.SemiBold,
    color: appColor.darkLabel,
    fontSize: RFValue(13),
    lineHeight: normalize(19),
    paddingRight: normalize(14),
  },

  teacherCodeInput: {
    backgroundColor: appColor.white,
    height: normalize(40),
    fontSize: RFValue(12),
    lineHeight: normalize(20),
    fontFamily: Fonts.Regular,
    paddingVertical: normalize(2),
  },

  passwordRequirements: {
    marginTop: normalize(12),
    backgroundColor: appColor.MeetingIconBgColor,
    padding: normalize(12),
    borderRadius: normalize(8),
  },
  reqRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: normalize(8),
  },
  reqDot: {
    width: normalize(10),
    height: normalize(10),
    borderRadius: normalize(5),
    backgroundColor: appColor.disableaGrey,
    marginRight: normalize(10),
  },
  reqDotActive: {
    backgroundColor: appColor.primary_new,
  },
  reqText: {
    color: appColor.secondaryLabel,
    fontFamily: Fonts.Regular,
  },

  submitWrap: {
    marginTop: normalize(15),
  },

  submitText: {
    fontFamily: Fonts.Regular,
    fontSize: RFValue(11.5),
    color: appColor.white,
    textAlign: "center",
    lineHeight: normalize(19),
  },
  termsText: {
    paddingTop: normalize(8),
    color: appColor.secondaryLabel,
    fontFamily: Fonts.Regular,
    lineHeight: normalize(20),
    fontSize: RFValue(10),
    textAlign: "center",
  },
});
