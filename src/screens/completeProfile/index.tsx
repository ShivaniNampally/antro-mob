// CompleteProfile.tsx
import React, { useState } from "react";
import {
  SafeAreaView,
  ScrollView,
  View,
  Text,
  TouchableOpacity,
} from "react-native";
import { TextInput } from "react-native-paper";
import Icon from "react-native-vector-icons/FontAwesome5";

import { Button } from "../../components";
import { styles } from "./styles";
import { useTranslation } from "react-i18next";
import { appColor } from "../../constants/colors";
import { Email1, Phone1, Success, TickIcon, UserIcon } from "../../assets/svg";

const CompleteProfile = ({ navigation }: any) => {
  const { t } = useTranslation?.() || { t: (s: string) => s };

  const [medicalHistory, setMedicalHistory] = useState({
    Asthma: false,
    Heart: false,
    BP: false,
    BackPain: false,
    Walking: false,
  });

  const [takingMeds, setTakingMeds] = useState<"no" | "yes">("no");
  const [psyTreatment, setPsyTreatment] = useState<"no" | "yes">("no");
  const [snore, setSnore] = useState<"no" | "yes">("no");
  const [teacherFullTime, setTeacherFullTime] = useState(false);
  const [teacherPartTime, setTeacherPartTime] = useState(false);
  const [otherCondition, setOtherCondition] = useState("");
  const [teacherCode, setTeacherCode] = useState("");
  const [hPlace, setHPlace] = useState("");
  const [hDate, setHDate] = useState("");
  const [hTeacher, setHTeacher] = useState("");
  const [p2Place, setP2Place] = useState("");
  const [p2Date, setP2Date] = useState("");
  const [p2Teacher, setP2Teacher] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const passwordValid = password?.length >= 8;
  const passwordsMatch = password?.length > 0 && password === confirmPassword;

  const toggleMedical = (key: keyof typeof medicalHistory) =>
    setMedicalHistory((p) => ({ ...p, [key]: !p[key] }));

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.topContainer}>
          <View style={styles.logoCircle}>
            <UserIcon style={styles.logoImage} />
          </View>

          <Text style={styles.screenTitle}>
            {t("Texts.CompleteProfile.CompleteProfileTitle")}
          </Text>
          <Text style={styles.screenSubtitle}>
            {t("Texts.CompleteProfile.CompleteProfileSubtitle")}
          </Text>
        </View>

        {/* Verified Details */}
        <View style={styles.card}>
          <View style={styles.verifiedHeader}>
            <TickIcon width={30} height={30} />
            <Text style={styles.verifiedTitle}>
              {t("Texts.CompleteProfile.VerifiedDetails")}
            </Text>
          </View>

          <View style={styles.verifiedRow}>
            <Email1 width={15} height={15} style={styles.icon} />
            <Text style={styles.verifiedLabel}>
              {t("Texts.CompleteProfile.PhoneLabel")}
            </Text>
            <Text style={styles.verifiedValue}>+91 23847 20974</Text>
          </View>

          <View style={styles.verifiedRow}>
            <Phone1 width={15} height={15} style={styles.icon} />
            <Text style={styles.verifiedLabel}>
              {t("Texts.CompleteProfile.AadhaarLabel")}
            </Text>
            <Text style={styles.verifiedValue}>7326 9482 3872</Text>
          </View>
        </View>

        {/* Profile Details */}
        <View style={styles.card}>
          <View style={styles.profileHeader}>
            <Text style={styles.profileHeaderTitle}>
              {t("Texts.CompleteProfile.ProfileDetails")}
            </Text>
            <View style={styles.autoFilledBadge}>
              <Text style={styles.autoFilledText}>
                {t("Texts.CompleteProfile.AutoFilledFromAadhaar")}
              </Text>
            </View>
          </View>

          <View style={styles.profileRow}>
            <View style={styles.avatarWrap}>
              <UserIcon />
              <Success style={styles.avatarBadge} width={16} height={16} />
            </View>

            <View style={styles.profileInfo}>
              <Text style={styles.nameText}>Priya Sharma</Text>
              <Text style={styles.memberText}>AOL Community Member</Text>

              <View style={styles.metaRow}>
                <Text style={styles.metaIcon}>📅</Text>
                <Text style={styles.metaText}>Born 15/03/1992</Text>
              </View>
            </View>
          </View>

          <View style={styles.infoBox}>
            <Text style={styles.infoLabel}>
              {t("Texts.CompleteProfile.Address")}
            </Text>
            <Text style={styles.infoValue}>
              A-204, Lotus Apartments, Sector 15, Noida, Uttar Pradesh - 201301
            </Text>
          </View>

          <View style={styles.infoBoxSmall}>
            <Text style={styles.infoLabel}>
              {t("Texts.CompleteProfile.Gender")}
            </Text>
            <Text style={styles.infoValue}>Female</Text>
          </View>

          <Text style={styles.helperText}>
            {t("Texts.CompleteProfile.DetailsCanBeUpdated")}
          </Text>
        </View>

        {/* Health Condition */}
        <View style={[styles.card, styles.healthCard]}>
          <View style={styles.healthHeader}>
            <Text style={styles.healthTitle}>
              {t("Texts.CompleteProfile.HealthCondition")}
            </Text>
          </View>

          <Text style={styles.sectionLabel}>
            {t("Texts.CompleteProfile.MedicalHistory")}
          </Text>
          <View style={styles.checkRow}>
            {["Asthma", "BP", "Heart", "BackPain", "Walking"]?.map((item) => (
              <TouchableOpacity
                key={item}
                style={styles.checkItem}
                onPress={() => toggleMedical(item as any)}
              >
                <View
                  style={[
                    styles.checkbox,
                    medicalHistory[item as keyof typeof medicalHistory] &&
                      styles.checkboxChecked,
                  ]}
                >
                  {medicalHistory[item as keyof typeof medicalHistory] && (
                    <View style={styles.checkboxTick} />
                  )}
                </View>
                <Text style={styles.checkLabel}>
                  {item === "BackPain"
                    ? "Back pain"
                    : item === "Heart"
                    ? "Heart Problem"
                    : item === "Walking"
                    ? "Walking Difficulty"
                    : item}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.sectionLabel}>
            {t("Texts.CompleteProfile.OthersSpecify")}
          </Text>
          <TextInput
            mode="outlined"
            value={otherCondition}
            onChangeText={setOtherCondition}
            placeholder={t(
              "Texts.CompleteProfile.SpecifyOtherMedicalConditions"
            )}
            style={styles.input}
            outlineStyle={styles.inputOutline}
            theme={{ colors: { primary: appColor.primary_new } }}
          />

          <Text style={styles.sectionLabel}>
            {t("Texts.CompleteProfile.TakingAnyMedicines")}
          </Text>
          <View style={styles.radioRow}>
            {["no", "yes"]?.map((option) => (
              <TouchableOpacity
                key={option}
                style={styles.radioItem}
                onPress={() => setTakingMeds(option as any)}
              >
                <View
                  style={[
                    styles.radio,
                    takingMeds === option && styles.radioChecked,
                  ]}
                />
                <Text style={styles.radioLabel}>
                  {t(
                    `Texts.CompleteProfile.${option === "yes" ? "Yes" : "No"}`
                  )}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.sectionLabel}>
            {t("Texts.CompleteProfile.UndergonePsychiatricTreatment")}
          </Text>
          <View style={styles.radioRow}>
            {["no", "yes"]?.map((option) => (
              <TouchableOpacity
                key={option}
                style={styles.radioItem}
                onPress={() => setPsyTreatment(option as any)}
              >
                <View
                  style={[
                    styles.radio,
                    psyTreatment === option && styles.radioChecked,
                  ]}
                />
                <Text style={styles.radioLabel}>
                  {t(
                    `Texts.CompleteProfile.${option === "yes" ? "Yes" : "No"}`
                  )}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.sectionLabel}>
            {t("Texts.CompleteProfile.DoYouSnore")}
          </Text>
          <View style={styles.radioRow}>
            {["no", "yes"].map((option) => (
              <TouchableOpacity
                key={option}
                style={styles.radioItem}
                onPress={() => setSnore(option as any)}
              >
                <View
                  style={[
                    styles.radio,
                    snore === option && styles.radioChecked,
                  ]}
                />
                <Text style={styles.radioLabel}>
                  {t(
                    `Texts.CompleteProfile.${option === "yes" ? "Yes" : "No"}`
                  )}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Programs */}
        <View style={styles.card}>
          <Text style={styles.programsTitle}>
            {t("Texts.CompleteProfile.ProgramsTitle")}
          </Text>

          <View style={styles.programsHeader}>
            {[
              t("Texts.CompleteProfile.ProgramName"),
              t("Texts.CompleteProfile.Place"),
              t("Texts.CompleteProfile.Date"),
              t("Texts.CompleteProfile.TeacherName"),
            ].map((col, idx) => (
              <Text key={String(idx)} style={styles.programsCol}>
                {col}
              </Text>
            ))}
          </View>

          {[
            {
              label: t("Texts.CompleteProfile.HappinessYLT"),
              values: [hPlace, hDate, hTeacher],
            },
            {
              label: t("Texts.CompleteProfile.Part2AMP"),
              values: [p2Place, p2Date, p2Teacher],
            },
          ].map((prog, i) => (
            <View key={i} style={styles.programRow}>
              <Text style={styles.programLabel}>{prog.label}</Text>
              <TextInput
                mode="outlined"
                placeholder={t("Texts.CompleteProfile.Place")}
                value={prog.values[0]}
                onChangeText={i === 0 ? setHPlace : setP2Place}
                style={styles.programInput}
                outlineStyle={styles.inputOutline}
                theme={{ colors: { primary: appColor.primary_new } }}
              />
              <TextInput
                mode="outlined"
                placeholder={t("Texts.CompleteProfile.Date")}
                value={prog.values[1]}
                onChangeText={i === 0 ? setHDate : setP2Date}
                style={styles.programInput}
                outlineStyle={styles.inputOutline}
                theme={{ colors: { primary: appColor.primary_new } }}
              />
              <TextInput
                mode="outlined"
                placeholder={t("Texts.CompleteProfile.TeacherName")}
                value={prog.values[2]}
                onChangeText={i === 0 ? setHTeacher : setP2Teacher}
                style={styles.programInput}
                outlineStyle={styles.inputOutline}
                theme={{ colors: { primary: appColor.primary_new } }}
              />
            </View>
          ))}

          <View style={styles.teacherBox}>
            <View style={styles.teacherRow}>
              <Text style={styles.teacherLabel} numberOfLines={2}>
                {t("Texts.CompleteProfile.OnlyForAOLTeachers")}
              </Text>

              <View style={styles.teacherCheckboxRow}>
                {[
                  {
                    label: t("Texts.CompleteProfile.FullTime"),
                    state: teacherFullTime,
                    setter: setTeacherFullTime,
                  },
                  {
                    label: t("Texts.CompleteProfile.PartTime"),
                    state: teacherPartTime,
                    setter: setTeacherPartTime,
                  },
                ]?.map((item) => (
                  <TouchableOpacity
                    key={item.label}
                    style={styles.teacherCheckItem}
                    onPress={() => item.setter(!item.state)}
                  >
                    <View
                      style={[
                        styles.checkbox,
                        item.state && styles.checkboxChecked,
                      ]}
                    >
                      {item.state && <View style={styles.checkboxTick} />}
                    </View>
                    <Text style={styles.teacherCheckLabel}>{item.label}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.teacherCodeRow}>
              <Text style={styles.teacherCodeLabel}>
                {t("Texts.CompleteProfile.TeacherCodeLabel")}
              </Text>

              <TextInput
                mode="outlined"
                placeholder={t("Texts.CompleteProfile.TeacherCodePlaceholder")}
                value={teacherCode}
                onChangeText={setTeacherCode}
                style={styles.teacherCodeInput}
                outlineStyle={styles.inputOutline}
                theme={{ colors: { primary: appColor.primary_new } }}
              />
            </View>
          </View>
        </View>

        {/* Password */}
        {/* Password */}
        <View style={styles.card}>
          <Text style={styles.sectionLabel}>
            {t("Texts.CompleteProfile.CreatePassword")}
          </Text>

          {/* Password Field */}
          <View style={styles.inputRowContainer}>
            <TextInput
              mode="outlined"
              placeholder={t("Texts.CompleteProfile.EnterYourPassword")}
              secureTextEntry={!showPassword}
              value={password}
              onChangeText={setPassword}
              style={styles.input}
              outlineStyle={styles.inputOutline}
              placeholderTextColor={appColor.placeHolder}
              outlineColor={appColor.placeHolder}
              activeOutlineColor={appColor.primary_new}
              theme={{ colors: { primary: appColor.primary_new } }}
            />
            <TouchableOpacity
              style={styles.iconWrapper}
              onPress={() => setShowPassword((prev) => !prev)}
            >
              <Icon
                name={showPassword ? "eye" : "eye-slash"}
                size={20}
                color={appColor.black}
              />
            </TouchableOpacity>
          </View>

          <Text style={styles.sectionLabel}>
            {t("Texts.CompleteProfile.ConfirmPassword")}
          </Text>

          {/* Confirm Password Field */}
          <View style={styles.inputRowContainer}>
            <TextInput
              mode="outlined"
              placeholder={t("Texts.CompleteProfile.ConfirmYourPassword")}
              secureTextEntry={!showConfirmPassword}
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              style={styles.input}
              outlineStyle={styles.inputOutline}
              placeholderTextColor={appColor.placeHolder}
              outlineColor={appColor.placeHolder}
              activeOutlineColor={appColor.primary_new}
              theme={{ colors: { primary: appColor.primary_new } }}
            />
            <TouchableOpacity
              style={styles.iconWrapper}
              onPress={() => setShowConfirmPassword((prev) => !prev)}
            >
              <Icon
                name={showConfirmPassword ? "eye" : "eye-slash"}
                size={20}
                color={appColor.black}
              />
            </TouchableOpacity>
          </View>

          {/* Password Requirements */}
          <View style={styles.passwordRequirements}>
            <View style={styles.reqRow}>
              <View
                style={[styles.reqDot, passwordValid && styles.reqDotActive]}
              />
              <Text style={styles.reqText}>
                {t("Texts.CompleteProfile.AtLeast8Chars")}
              </Text>
            </View>

            <View style={styles.reqRow}>
              <View
                style={[styles.reqDot, passwordsMatch && styles.reqDotActive]}
              />
              <Text style={styles.reqText}>
                {t("Texts.CompleteProfile.PasswordsMatch")}
              </Text>
            </View>
          </View>
        </View>

        {/* Submit */}
        <View style={styles.submitWrap}>
          <Button
            text={t("Texts.CompleteProfile.CompleteSetupEnterCommunity")}
            onPress={() => {
              if (!passwordValid || !passwordsMatch) return;
            }}
            textStyle={styles.submitText}
          />
          <Text style={styles.termsText}>
            {t("Texts.CompleteProfile.TermsText")}
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default CompleteProfile;
