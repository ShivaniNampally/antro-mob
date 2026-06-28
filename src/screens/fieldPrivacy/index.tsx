import React, { useEffect, useRef, useState } from "react";
import {
  View,
  ScrollView,
  Platform,
  TouchableOpacity,
  BackHandler,
  TouchableWithoutFeedback,
  Keyboard,
  FlatList,
  UIManager,
  findNodeHandle,
  KeyboardAvoidingView,
  SafeAreaView,
} from "react-native";
import { useSelector } from "react-redux";
import FastImage from "react-native-fast-image";
import { useTranslation } from "react-i18next";
import { Toast } from "native-base";

// local imports
import { CompleteTag, Info, Plus, UserIcon } from "../../assets/svg";
import { normalize } from "../../utils/normalize";
import { SCREEN_NAMES } from "../../constants";
import { ActionSheet, Button, GradientText, Text } from "../../components";
import Header from "../../components/header";
import styles from "./styles";
import { appColor } from "../../constants/colors";
import { apiService } from "../../api/apiservice";
import { Config } from "../../api/config";
import { handleTokenExpiry } from "../../utils/functions";
import CheckBox from "./components/Checkbox";
import SelectedField from "./components/SelectedField";

const FieldPrivacy = ({ navigation }: any) => {
  const { t } = useTranslation();
  const { user_data, activeProfile } = useSelector((state: any) => state.login);
  const { selectedLanguage } = useSelector((state: any) => state.permissions);
  const [section, setSection] = useState("");
  const [fieldKeyMapping, setFieldKeyMapping] = useState<any>({});
  const [fields, setFields] = useState([]);
  const [fieldLabelToKeyMapping, setFieldLabelToKeyMapping] = useState<any>({});
  const infoIconRef = useRef<any>(null);
  const [infoModalPos, setInfoModalPos] = useState({ top: 0, left: 0 });

  // State for modals
  const [modals, setModals] = useState<any>({
    fieldHideModal: false,
    fieldPrivacyModal: false,
    infoModalVisible: false,
  });

  // State for selected fields
  const [selectedFields, setSelectedFields] = useState<any>({
    fieldHide: {},
    fieldPrivacy: {},
  });

  // State for selected fields displayed in the UI
  const [selectedFieldNamesToShow, setSelectedFieldNamesToShow] = useState<any>(
    {
      fieldHide: [],
      fieldPrivacy: [],
    }
  );
  const [tempSelectedFields, setTempSelectedFields] = useState<any>({
    fieldHide: {},
    fieldPrivacy: {},
  });
  const [fieldsLoading, setFieldsLoading] = useState(true);
  const [isAnyFieldSelected, setIsAnyFieldSelected] = useState(false);
  const [initialSelectedFields, setInitialSelectedFields] = useState({
    fieldHide: {},
    fieldPrivacy: {},
  });
  const [isSaveDisabled, setIsSaveDisabled] = useState(true);
  useEffect(() => {
    if (fieldsLoading) {
      setIsSaveDisabled(true);
      return;
    }

    const areObjectsEqual = (
      obj1: Record<string, boolean>,
      obj2: Record<string, boolean>
    ) => {
      const keys1 = Object?.keys(obj1);
      const keys2 = Object?.keys(obj2);
      if (keys1?.length !== keys2?.length) return false;
      return keys1?.every((key) => obj1[key] === obj2[key]);
    };

    const fieldHideEqual = areObjectsEqual(
      selectedFields?.fieldHide || {},
      initialSelectedFields?.fieldHide || {}
    );
    const fieldPrivacyEqual = areObjectsEqual(
      selectedFields?.fieldPrivacy || {},
      initialSelectedFields?.fieldPrivacy || {}
    );

    const noChangesMade = fieldHideEqual && fieldPrivacyEqual;

    setIsSaveDisabled(noChangesMade);
  }, [selectedFields, initialSelectedFields, fieldsLoading]);

  useEffect(() => {
    const backAction = () => {
      navigation.navigate(SCREEN_NAMES.settingScreen);
      return true;
    };
    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      backAction
    );
    return () => backHandler.remove();
  }, []);

  useEffect(() => {
    getProfileData();
  }, []);
  useEffect(() => {
    ["fieldHide", "fieldPrivacy"]?.forEach((section) => {
      const modalKey = `${section}Modal`;
      if (modals[modalKey]) {
        setTempSelectedFields((prev: any) => ({
          ...prev,
          [section]: { ...(selectedFields?.[section] || {}) },
        }));
      }
    });
  }, [modals]);
  useEffect(() => {
    const hideSelected = Object?.values(selectedFields?.fieldHide || {})?.some(
      Boolean
    );
    const privacySelected = Object?.values(
      selectedFields?.fieldPrivacy || {}
    )?.some(Boolean);
    setIsAnyFieldSelected(hideSelected || privacySelected);
  }, [selectedFields]);

  const getProfileData = async () => {
    try {
      setFieldsLoading(true);
      const response = await apiService.get({
        endPoint: `${Config.BaseURL}${Config.EndPoints.GetProfileByID}${activeProfile?.antro_id}/`,
        withCredentials: true,
      });

      if (response?.status === 200) {
        const frontendFields =
          response?.data?.data?.frontend_visibility_fields || [];
        const fieldMapping = Object?.fromEntries(
          frontendFields?.map(({ key }: any) => [key, key])
        );
        const fieldKeyMapping = Object?.fromEntries(
          frontendFields?.map(({ key, label }: any) => [key, label])
        );
        const fieldLabelToKeyMapping = Object.fromEntries(
          frontendFields?.map(({ key, label }: any) => [label, key])
        );

        setFieldLabelToKeyMapping(fieldLabelToKeyMapping);

        const fields = frontendFields?.map(({ key }: any) => key);

        const hiddenFields = response?.data?.data?.hidden_fields
          ? Object.keys(response?.data?.data?.hidden_fields)
          : [];
        const privateFields = response?.data?.data?.private_fields
          ? Object.keys(response?.data?.data?.private_fields)
          : [];
        const hiddenFieldsMap = hiddenFields?.reduce(
          (acc, field) => ({ ...acc, [field]: true }),
          {}
        );
        const privateFieldsMap = privateFields?.reduce(
          (acc, field) => ({ ...acc, [field]: true }),
          {}
        );

        setSelectedFields({
          fieldHide: hiddenFieldsMap,
          fieldPrivacy: privateFieldsMap,
        });
        setInitialSelectedFields({
          fieldHide: hiddenFieldsMap,
          fieldPrivacy: privateFieldsMap,
        });

        setSelectedFieldNamesToShow({
          fieldHide: hiddenFields?.map((key) => fieldKeyMapping[key] || key),
          fieldPrivacy: privateFields?.map(
            (key) => fieldKeyMapping[key] || key
          ),
        });
        setFieldKeyMapping(fieldKeyMapping);
        setFields(fields);
      } else {
        throw new Error("Unexpected response structure");
      }
    } catch (error) {
      console.error("Error in fetching profile data:", error);
      Toast.show({ description: t("Texts.Common.ErrorMessage") });
    } finally {
      setFieldsLoading(false);
    }
  };

  const removeFieldFromSelection = (
    field: string,
    section: "fieldHide" | "fieldPrivacy"
  ) => {
    const keyFromLabel = fieldLabelToKeyMapping[field];
    if (!keyFromLabel) return;

    // Remove from selectedFields
    setSelectedFields((prevState: any) => {
      const updatedSection = { ...prevState[section] };
      delete updatedSection[keyFromLabel];

      return {
        ...prevState,
        [section]: updatedSection,
      };
    });

    // Remove from selectedFieldNamesToShow
    setSelectedFieldNamesToShow((prevNames: any) => {
      return {
        ...prevNames,
        [section]: prevNames[section]?.filter((name: string) => name !== field),
      };
    });
  };

  const handleInfoIconPress = (selectedSection: string) => {
    const node = findNodeHandle(infoIconRef.current);
    if (node) {
      UIManager.measureInWindow(node, (x, y, width, height) => {
        setInfoModalPos({
          top: y + height + normalize(5),
          left: x - normalize(20),
        });
        setSection(selectedSection);
        setModals((prev: any) => ({
          ...prev,
          infoModalVisible: !modals.infoModalVisible,
        }));
      });
    }
  };

  const dismissModals = () => {
    if (modals.infoModalVisible) {
      setModals({ ...modals, infoModalVisible: false });
    }
    Keyboard.dismiss();
  };

  const handleAddFieldsPress = (section: "fieldHide" | "fieldPrivacy") => {
    if (modals.infoModalVisible) {
      setModals({ ...modals, infoModalVisible: false });
    }

    const shownNames = selectedFieldNamesToShow?.[section] || [];
    const newSelectedSectionState: Record<string, boolean> = {};

    shownNames?.forEach((name: any) => {
      const apiKey =
        Object?.keys(fieldKeyMapping)?.find(
          (key) => fieldKeyMapping[key] === name
        ) || name;
      newSelectedSectionState[apiKey] = true;
    });

    setSelectedFields((prev: any) => ({
      ...prev,
      [section]: newSelectedSectionState,
    }));

    setModals((prev: any) => ({
      ...prev,
      [section === "fieldHide" ? "fieldHideModal" : "fieldPrivacyModal"]: true,
    }));
  };

  const submitFieldsSelection = async () => {
    const hideFields = Object?.keys(selectedFields?.fieldHide || {}).filter(
      (key) => selectedFields?.fieldHide[key]
    );

    const privacyFields = Object?.keys(
      selectedFields?.fieldPrivacy || {}
    )?.filter((key) => selectedFields?.fieldPrivacy[key]);
    const payload = {
      hide_fields: hideFields,
      private_fields: privacyFields,
    };
    try {
      const response = await apiService.post({
        endPoint: `${Config.BaseURL}${Config.EndPoints.FieldsHide}${activeProfile?.profile_id}/`,
        withCredentials: true,
        payload: payload,
      });

      if (response?.status === 200) {
        setSelectedFields({
          fieldHide: response.data.data.hidden_fields || {},
          fieldPrivacy: response.data.data.private_fields || {},
        });
        Toast.show({ description: "Successfully Applied" });
        navigation.navigate(SCREEN_NAMES.settingScreen);
      }
    } catch (error: any) {
      navigation.navigate(SCREEN_NAMES.settingScreen);
      if (error?.response?.status === 401) {
        handleTokenExpiry(navigation);
      } else if (error?.response?.status === 400) {
        Toast.show({
          description: JSON.stringify(error?.response?.data?.errors),
        });
      } else {
        Toast.show({ description: t("Texts.Common.ErrorMessage") });
      }
    }
  };

  const showSelectedFields = () => {
    return (
      <>
        {["fieldHide", "fieldPrivacy"]?.map((section: any) => {
          const selectedFieldsArray = selectedFieldNamesToShow[section] || [];
          const isAllSelected = selectedFieldsArray?.length >= fields?.length;
          const sectionTitle = t(
            `Texts.FieldPrivacy.${
              section === "fieldHide" ? "FieldHide" : "PrivateField"
            }`
          );

          return (
            <View
              key={section}
              style={[
                styles.headerColumn,
                {
                  marginLeft:
                    Platform.OS === "ios" && selectedLanguage === "ar"
                      ? normalize(50)
                      : 0,
                },
              ]}
            >
              {/* Header with Info icon */}
              <View>
                <View style={styles.infoRow}>
                  <TouchableOpacity
                    onPress={() => handleInfoIconPress(section)}
                    disabled={
                      Object.keys(selectedFields.fieldHide)?.length > 0 ||
                      Object.keys(selectedFields.fieldPrivacy)?.length > 0
                    }
                    ref={infoIconRef}
                    style={{ flexDirection: "row", alignItems: "center" }}
                  >
                    <Text style={styles.title}>{sectionTitle}</Text>
                    {Object.keys(selectedFields.fieldHide)?.length === 0 &&
                      Object.keys(selectedFields.fieldPrivacy)?.length ===
                        0 && <Info style={styles.info} />}
                  </TouchableOpacity>
                </View>

                {section === "fieldHide" &&
                  (Object.keys(selectedFields?.fieldPrivacy || {})?.length >
                    0 ||
                    Object.keys(selectedFields?.fieldHide || {})?.length >
                      0) && (
                    <Text style={styles.infoText}>
                      {t("Texts.FieldPrivacy.HideInfoMessage")}
                    </Text>
                  )}

                {section === "fieldPrivacy" &&
                  (Object.keys(selectedFields?.fieldPrivacy || {})?.length >
                    0 ||
                    Object.keys(selectedFields?.fieldHide || {})?.length >
                      0) && (
                    <Text style={styles.infoText}>
                      {t("Texts.FieldPrivacy.PrivateInfoMessage")}
                    </Text>
                  )}
              </View>

              {/* Selected fields */}
              <View style={styles.selectedFieldsContainer}>
                {selectedFieldsArray?.length > 0 && (
                  <View style={styles.selectedFieldsWrapper}>
                    {selectedFieldsArray?.map((field: any) => (
                      <SelectedField
                        key={field}
                        field={field}
                        onRemove={() => {
                          if (modals.infoModalVisible) {
                            setModals({ ...modals, infoModalVisible: false });
                          }
                          removeFieldFromSelection(field, section);
                        }}
                      />
                    ))}
                  </View>
                )}

                {selectedFieldsArray?.length > 0 && (
                  <View style={styles.dottedLine} />
                )}
              </View>

              {/* Add Fields Button */}
              {!isAllSelected && (
                <TouchableOpacity
                  style={styles.addFieldsButton}
                  onPress={() => {
                    handleAddFieldsPress(section);
                  }}
                >
                  <View style={styles.plusButton}>
                    <Plus />
                  </View>
                  <GradientText
                    colors={appColor.gradientBtnColors}
                    style={styles.addFields}
                  >
                    {t("Texts.FieldPrivacy.AddFields")}
                  </GradientText>
                </TouchableOpacity>
              )}
            </View>
          );
        })}
      </>
    );
  };

  const showAvailableFieldsModal = () => (
    <>
      {["fieldHide", "fieldPrivacy"].map((section) => (
        <ActionSheet
          key={section}
          isOpen={modals[`${section}Modal`]}
          onClose={() => {
            if (modals.infoModalVisible) {
              setModals({ ...modals, infoModalVisible: false });
            }
            setModals((prev: any) => ({
              ...prev,
              [`${section}Modal`]: false,
            }));
            setTempSelectedFields((prev: any) => ({
              ...prev,
              [section]: {},
            }));
          }}
        >
          <View style={styles.bottomSheetMainView}>
            {/* Sheet Header Row */}
            <View style={styles.bottomSheetRow}>
              <View style={styles.moreOptionLeft}>
                <Text fontSize="18" fontWeight="semibold">
                  {section === "fieldHide"
                    ? t("Texts.FieldPrivacy.AddHideFields")
                    : t("Texts.FieldPrivacy.AddPrivateFields")}
                </Text>
              </View>
              <View style={styles.moreOptionRight}>
                <TouchableOpacity
                  onPress={() => {
                    if (modals.infoModalVisible) {
                      setModals({ ...modals, infoModalVisible: false });
                    }
                    setTempSelectedFields((prev: any) => ({
                      ...prev,
                      [section]: {},
                    }));
                  }}
                >
                  <Text style={styles.clearAll}>
                    {t("Texts.FieldPrivacy.ClearAll")}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Field List */}
            <FlatList
              data={fields}
              keyExtractor={(item) => item}
              style={{ height: normalize(280) }}
              showsVerticalScrollIndicator={true}
              renderItem={({ item: field, index }) => {
                const localizedKey = fieldKeyMapping[field] || field;
                const isLastItem = index === fields?.length - 1;
                return (
                  <View
                    style={[styles.fieldRow, isLastItem && { marginBottom: 5 }]}
                  >
                    <CheckBox
                      selected={tempSelectedFields?.[section]?.[field] || false}
                      onPress={() => {
                        if (modals.infoModalVisible) {
                          setModals({ ...modals, infoModalVisible: false });
                        }
                        setTempSelectedFields((prev: any) => ({
                          ...prev,
                          [section]: {
                            ...prev[section],
                            [field]: !prev[section]?.[field],
                          },
                        }));
                      }}
                      label={`${localizedKey}`}
                    />
                  </View>
                );
              }}
            />
          </View>

          {/** ⬇️ Button Always Visible */}
          <Button
            text={t("Texts.FieldPrivacy.AddFields")}
            onPress={() => {
              if (modals.infoModalVisible) {
                setModals({ ...modals, infoModalVisible: false });
              }
              const selectedSectionFields = tempSelectedFields?.[section] || {};
              const selectedNames = Object.entries(selectedSectionFields)
                .filter(([_, value]) => value)
                .map(([key]) => fieldKeyMapping[key] || key);

              setSelectedFields((prev: any) => ({
                ...prev,
                [section]: selectedSectionFields,
              }));

              setSelectedFieldNamesToShow((prev: any) => ({
                ...prev,
                [section]: selectedNames,
              }));

              setModals((prev: any) => ({
                ...prev,
                [`${section}Modal`]: false,
              }));
            }}
            style={styles.createBtn}
          />
        </ActionSheet>
      ))}
    </>
  );

  const showInformationMiniModal = () => (
    <>
      {modals.infoModalVisible && section == "fieldHide" && (
        <View style={styles.popoverContainer}>
          <View style={styles.popoverArrow} />
          <Text style={styles.popoverText}>
            {t("Texts.FieldPrivacy.HideInfoMessage")}
          </Text>
        </View>
      )}
    </>
  );

  const showInformationMiniBottomModal = () => (
    <>
      {modals.infoModalVisible && section === "fieldPrivacy" && (
        <View
          style={[
            styles.popoverContainer2,
            {
              top: infoModalPos?.top - 178,
              left: infoModalPos?.left + 40,
            },
          ]}
        >
          <View style={styles.popoverArrow2} />
          <Text style={styles.popoverText}>
            {t("Texts.FieldPrivacy.PrivateInfoMessage")}
          </Text>
        </View>
      )}
    </>
  );

  const showUserDetails = () => (
    <View
      style={[
        styles.headerRow,
        {
          marginLeft:
            Platform.OS === "ios" && selectedLanguage === "ar"
              ? normalize(50)
              : 0,
        },
      ]}
      onStartShouldSetResponder={() => true}
    >
      <Text style={styles.activeProfile}>
        {t("Texts.FieldPrivacy.ActiveProfile")}
      </Text>
      <View style={styles.itemLeft}>
        {activeProfile?.image ? (
          <FastImage
            source={{ uri: activeProfile?.image }}
            style={styles.cardProfileImage}
            resizeMode={FastImage.resizeMode.cover}
          />
        ) : (
          <UserIcon width={normalize(62)} height={normalize(62)} />
        )}
        <View style={styles.profileView}>
          <View style={styles.userProfileViewRow}>
            <Text style={styles.username}>{activeProfile?.alias_nn}</Text>
            <CompleteTag style={styles.userVerified} />
          </View>
          <Text ellipsizeMode="tail" numberOfLines={1} style={styles.email}>
            {activeProfile?.email
              ? activeProfile?.email
              : activeProfile?.phone_number}
          </Text>
        </View>
      </View>
    </View>
  );

  return (
    <ScrollView style={styles.container}>
      <TouchableWithoutFeedback onPress={dismissModals}>
        <View style={styles.container} onStartShouldSetResponder={() => true}>
          <Header
            showBackArrow
            screenName={t("Texts.SideMenu.FieldPrivacy")}
            onPressBack={() => navigation.navigate(SCREEN_NAMES.settingScreen)}
          />
          <View style={{ flex: 1 }}>
            <ScrollView
              nestedScrollEnabled
              style={styles.scroll}
              horizontal={false}
              showsVerticalScrollIndicator={false}
            >
              {showUserDetails()}
              {showSelectedFields()}
            </ScrollView>
            {showAvailableFieldsModal()}
            {modals.infoModalVisible &&
              section == "fieldHide" &&
              showInformationMiniModal()}
            {modals.infoModalVisible &&
              section == "fieldPrivacy" &&
              showInformationMiniBottomModal()}
            <Button
              text={t("Texts.FieldPrivacy.SaveAndApply")}
              onPress={submitFieldsSelection}
              style={styles.createBtn}
              disabled={isSaveDisabled}
            />
          </View>
        </View>
      </TouchableWithoutFeedback>
    </ScrollView>
  );
};

export default FieldPrivacy;
