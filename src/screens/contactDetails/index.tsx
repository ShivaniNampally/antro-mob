import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  FlatList,
  ScrollView,
  BackHandler,
  Platform,
  Alert,
  Linking,
  TextInput,
  TouchableWithoutFeedback,
  Modal,
  AppState,
} from "react-native";
import Icon from "react-native-vector-icons/MaterialIcons";
import { SafeAreaView } from "react-native-safe-area-context";
import Icon1 from "react-native-vector-icons/SimpleLineIcons";
import Icon2 from "react-native-vector-icons/FontAwesome5";
import moment from "moment";
import { useFocusEffect, useRoute } from "@react-navigation/native";
import Contacts from "react-native-contacts";
import { NativeModules } from "react-native";
import { useDispatch } from "react-redux";
import { check, PERMISSIONS, request, RESULTS } from "react-native-permissions";
import ImmediatePhoneCall from "react-native-immediate-phone-call";

import { styles } from "./styles";
import {
  CallHistoryItem,
  ContactDetailsProps,
} from "./IContactDetailsInterface";
import { appColor } from "../../constants/colors";
import { normalize } from "../../utils/normalize";
import { getCallHistory } from "../authenticCaller/components/callHistory/callLogs";
import { handleTokenExpiry, normalizePhoneNumber } from "../../utils/functions";
import { SCREEN_NAMES } from "../../constants";
import {
  AddContact,
  Call,
  EditContact,
  Heart,
  HeartFill,
  Message,
  Report,
} from "../../assets/svg";
import { setContactsPermission } from "../../redux/reducers/permissions";
import { showSettingsAlert } from "../../utils/permissions";
import { Config } from "../../api/config";
import { Toast } from "native-base";
import { apiService } from "../../api/apiservice";
import { useTranslation } from "react-i18next";
import { Dropdown } from "react-native-element-dropdown";

const { FavoriteContacts } = NativeModules;

const ContactDetails: React.FC<ContactDetailsProps> = ({ navigation }) => {
  const route = useRoute();
  const dispatch = useDispatch();
  const { t } = useTranslation();

  const { contact } = route?.params as {
    contact: any;
  };
  const isSavedContact = !!contact?.recordID;
  const [callHistory, setCallHistory] = useState<CallHistoryItem[]>([]);
  const [updatedContact, setUpdatedContact] = useState<any>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isFavorite, setIsFavorite] = useState(false);
  const [contactDetails, setContactDetails] = useState<any>(null);
  const [showOptions, setShowOptions] = useState(false);
  const [reportUIVisible, setReportUIVisible] = useState(false);
  const [reportCategory, setReportCategory] = useState("");
  const [reportMessage, setReportMessage] = useState("");
  const [showFullHistoryModal, setShowFullHistoryModal] = useState(false);

  const [resolvedRecordID, setResolvedRecordID] = useState(null);
  const [appState, setAppState] = useState(AppState.currentState);
  const wasInBackground = useRef(false);
  console.log(contact, "contacttdd");
  console.log(updatedContact, "updateddconttee");
  const triggerUpdate = async () => {
    console.log("ghttt");
    setUpdatedContact(contact);
    // your `fetchData()` logic from useFocusEffect
  };
  useEffect(() => {
    const subscription = AppState.addEventListener("change", (nextAppState) => {
      console.log(appState, "kjkjj");
      if (appState.match(/inactive|background/) && nextAppState === "active") {
        wasInBackground.current = true;
      }
      console.log(nextAppState, "appstateegg");
      setAppState(nextAppState);
    });
    console.log("listnerrrrgg");

    return () => subscription.remove();
  }, [appState]);

  useFocusEffect(
    useCallback(() => {
      let isActive = true;
      setUpdatedContact(contact);
      const handleFocus = async () => {
        if (wasInBackground.current || true) {
          wasInBackground.current = false;
          await triggerUpdate();
        }
      };

      handleFocus();

      const fetchData = async () => {
        setIsLoading(true);

        // Resolve recordID if missing
        let id = contact?.recordID;
        if (!id && contact?.phoneNumber) {
          id = await findRecordIDByPhone(contact?.phoneNumber);
        }
        if (isActive) setResolvedRecordID(id);

        // Check favorite if resolved recordID
        if (id) {
          await checkIfFavorite(id);
        } else {
          setIsFavorite(false);
        }

        // Fetch rest of data
        if (contact?.recordID) {
          // const contactData = await fetchContactById(contact?.recordID)
          // setUpdatedContact(contact)
          const allContacts = await Contacts.getAll();
          // const match = allContacts.find(
          //   (c) => c.recordID === contact.recordID
          // );
          // if (match && isActive) {
          //   const updatedImage = match.hasThumbnail
          //     ? match.thumbnailPath
          //     : null;
          //     console.log(match,'matchedd')
          //   setUpdatedContact((prev) => ({
          //     ...prev,
          //     profileImage: updatedImage,
          //     displayName: match.displayName || prev.displayName,
          //     // phoneNumber: prev.phoneNumber||  contact?.phoneNumbers?.[0]?.number
          //   }));
          // console.log('updareddd')
          // }
        }
        console.log("calleddd");
        if (contact?.phoneNumber) {
          const logs = await fetchCallHistoryForNumber(contact?.phoneNumber);
          if (isActive) setCallHistory(logs);
          await getContactDetails(contact?.phoneNumber);
        }

        if (contact?.recordID) {
          await fetchUpdatedContact(contact.recordID);
        }

        await requestContactsPermissions();
        if (isActive) setIsLoading(false);
      };

      fetchData();

      return () => {
        isActive = false;
      };
    }, [contact, appState])
  );

  useEffect(() => {
    const backAction = () => {
      // navigation.goBack();
      navigation.navigate(SCREEN_NAMES.authenticCaller);
      return true;
    };

    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      backAction
    );

    return () => backHandler.remove();
  }, [contact?.recordID, contact?.phoneNumber]);

  /**
   * 📌 Request Contacts Permissions (Android & iOS)
   */
  const requestContactsPermissions = async () => {
    let permissionType =
      Platform.OS === "android"
        ? PERMISSIONS.ANDROID.WRITE_CONTACTS
        : PERMISSIONS.IOS.CONTACTS;

    const contactsPermissionStatus = await check(permissionType);
    if (contactsPermissionStatus === RESULTS.GRANTED) {
      dispatch(setContactsPermission(true));
      if (isSavedContact && Platform.OS === "android") await checkIfFavorite();
    } else if (contactsPermissionStatus === RESULTS.BLOCKED) {
      dispatch(setContactsPermission(false));
      showSettingsAlert("Contacts");
    } else {
      const contactsRequestResult = await request(permissionType);
      dispatch(
        setContactsPermission(contactsRequestResult === RESULTS.GRANTED)
      );
      if (isSavedContact && Platform.OS === "android") await checkIfFavorite();
    }
  };

  const getContactDetails = async (phoneNumber: string) => {
    let formattedNumber = phoneNumber;

    if (phoneNumber?.startsWith("+91")) {
      // Already in correct format
      formattedNumber = phoneNumber;
    } else if (/^\d{10}$/.test(phoneNumber)) {
      // 10 digit number
      formattedNumber = `+91${phoneNumber}`;
    } else if (/^91\d{10}$/.test(phoneNumber)) {
      // 12 digits starting with 91 but missing '+'
      formattedNumber = `+${phoneNumber}`;
    }
    await apiService
      .post({
        endPoint: `${Config.BaseURL}${Config.EndPoints.ContactIdentity}`,
        withCredentials: true,
        payload: { contact_identifier: formattedNumber },
      })
      .then(async (response: any) => {
        if (response?.status === 200) {
          setContactDetails(response?.data?.data);
        }
      })
      .catch((error: any) => {
        setIsLoading(false);
        if (error?.response?.status === 401) {
          handleTokenExpiry(navigation);
        } else if (error?.response?.status === 400) {
          Toast.show({
            description: JSON.stringify(error?.response?.data?.message),
          });
        } else {
          Toast.show({
            description: t("Texts.Common.ErrorMessage"),
          });
        }
      });
  };

  const handleBlockContact = async () => {
    const formattedNumber = updatedContact?.phoneNumber?.startsWith("+91")
      ? updatedContact.phoneNumber
      : `+91${updatedContact?.phoneNumber}`;

    try {
      const response = await apiService.post({
        endPoint: `${Config.BaseURL}${Config.EndPoints.BlockContact}`,
        withCredentials: true,
        payload: { contact_identifier: formattedNumber },
      });

      if (response?.status === 200) {
        Toast.show({ description: "Contact has been blocked successfully." });
      }
    } catch (error: any) {
      setIsLoading(false);

      if (error?.response?.status === 401) {
        handleTokenExpiry(navigation);
      } else if (error?.response?.status === 400) {
        Toast.show({
          description: JSON.stringify(error?.response?.data?.message),
        });
      } else {
        Toast.show({
          description: t("Texts.Common.ErrorMessage"),
        });
      }
    } finally {
      setShowOptions(false); // Close the options popup
    }
  };
  const handleReportSpam = async () => {
    const formattedNumber = updatedContact?.phoneNumber?.startsWith("+91")
      ? updatedContact.phoneNumber
      : `+91${updatedContact?.phoneNumber}`;

    try {
      const response = await apiService.post({
        endPoint: `${Config.BaseURL}${Config.EndPoints.ReportContact}`,
        withCredentials: true,
        payload: {
          contact_identifier: formattedNumber,
          report_reason: reportMessage || "No reason provided",
          category: reportCategory,
        },
      });

      if (response?.status === 200) {
        Toast.show({ description: "Report successfully." });
      } else {
        Toast.show({
          description: response?.data?.message || "Failed to report contact",
        });
      }
    } catch (error: any) {
      if (error?.response?.status === 401) {
        handleTokenExpiry(navigation);
      } else if (error?.response?.status === 400) {
        Toast.show({
          description: JSON.stringify(error?.response?.data?.message),
        });
      } else {
        Toast.show({
          description: t("Texts.Common.ErrorMessage"),
        });
      }
    } finally {
      setReportUIVisible(false);
    }
  };
  const fetchContactById = async (recordID) => {
    try {
      const contact = await Contacts.getContactById(recordID);
      console.log("Fetched Contact:", contact);
      return contact;
    } catch (err) {
      console.error("Error fetching contact:", err);
    }
  };

  const findRecordIDByPhone = async (phoneNumber) => {
    const allContacts = await Contacts.getAll();
    const normalizedPhone = normalizePhoneNumber(phoneNumber);

    const numbersToCheck = [normalizedPhone];

    if (normalizedPhone?.startsWith("91")) {
      numbersToCheck.push(normalizedPhone?.slice(2));
    } else {
      numbersToCheck?.push("91" + normalizedPhone);
    }

    const match = allContacts?.find((contact) =>
      contact.phoneNumbers?.some((pn) => {
        const contactNum = normalizePhoneNumber(pn.number);
        return numbersToCheck?.includes(contactNum);
      })
    );

    return match ? match.recordID : null;
  };

  const checkIfFavorite = async () => {
    let recordID = contact?.recordID;

    if (!recordID && contact?.phoneNumber) {
      recordID = await findRecordIDByPhone(contact.phoneNumber);
    }

    if (recordID) {
      const favoriteStatus = await FavoriteContacts.isContactFavorite(recordID);
      setIsFavorite(favoriteStatus);
      console.log(`✅ Contact favorite status (by recordID):`, favoriteStatus);
    } else {
      setIsFavorite(false);
      console.log("No recordID found, can't check favorite by recordID");
    }
  };

  const toggleFavorite = async () => {
    let recordID = contact?.recordID;

    if (!recordID && contact?.phoneNumber) {
      recordID = await findRecordIDByPhone(contact.phoneNumber);
    }

    if (!recordID) {
      console.warn("⚠️ Cannot toggle favorite - no valid recordID");
      return;
    }

    try {
      const newStatus = !isFavorite;
      await FavoriteContacts.markAsFavorite(recordID, newStatus);
      setIsFavorite(newStatus);
    } catch (error) {
      console.error("❌ Error toggling favorite status:", error);
    }
  };

  /** Fetch the latest contact details by recordID */
  const isValidPhoneNumber = (value: string) => {
    return /^\+?\d{6,15}$/?.test(value);
  };

  const fetchUpdatedContact = async (recordID: string) => {
    try {
      const allContacts = await Contacts.getAll();
      const matchedContact = allContacts.find((c) => c.recordID === recordID);

      if (matchedContact) {
        const primaryPhone = matchedContact.phoneNumbers?.[0]?.number?.trim();
        return {
          displayName: matchedContact?.displayName || contact?.name,
          phoneNumber: isValidPhoneNumber(primaryPhone)
            ? primaryPhone
            : contact.phoneNumber,
          email: matchedContact.emailAddresses?.[0]?.email || contact.email,
          profileImage: matchedContact?.thumbnailPath || contact?.profileImage,
        };
      }
      return null;
    } catch (error) {
      console.error("❌ Error fetching updated contact:", error);
      return null;
    }
  };

  const mapCallType = (rawType: number) => {
    switch (rawType) {
      case 1:
        return "INCOMING";
      case 2:
        return "OUTGOING";
      case 3:
        return "MISSED";
      case 4:
        return "VOICEMAIL";
      case 5:
        return "REJECTED";
      case 6:
        return "BLOCKED";
      case 7:
        return "ANSWERED_EXTERNALLY";
      default:
        return "UNKNOWN";
    }
  };
  const stripToLast10Digits = (phone: string = ""): string => {
    const digitsOnly = phone.replace(/\D/g, ""); // Remove non-digit characters
    return digitsOnly.slice(-10); // Take last 10 digits
  };
  const fetchCallHistoryForNumber = async (phoneNumber: string) => {
    try {
      const normalizedPhone = stripToLast10Digits(phoneNumber);
      const allLogs = await getCallHistory();
      const filteredLogs = allLogs.filter(
        (log: any) => stripToLast10Digits(log.phoneNumber) === normalizedPhone
      );

      const callLogs = filteredLogs.map((log) => ({
        ...log,
        type: mapCallType(log.rawType),
      }));

      return callLogs;
    } catch (error) {
      console.error("Error fetching call history:", error);
      return [];
    }
  };

  const handleBackAction = () => {
    // navigation.goBack();
    navigation.navigate(SCREEN_NAMES.authenticCaller);
  };

  const formatCallTime = useCallback((timestamp: string) => {
    const time = moment(Number(timestamp));
    const now = moment();
    if (time.isSame(now, "day")) return time.format("h:mm A");
    if (time.isSame(now.clone().subtract(1, "day"), "day"))
      return `Yesterday ${time.format("h:mm A")}`;
    if (time.isSame(now, "week")) return time.format("ddd • h:mm A");
    return time.format("D MMM • h:mm A");
  }, []);

  const formatDuration = useCallback((duration: number | undefined) => {
    if (!duration || duration <= 0) return "";
    const hours = Math.floor(duration / 3600);
    const minutes = Math.floor((duration % 3600) / 60);
    const seconds = duration % 60;
    let formatted = "";
    if (hours > 0) formatted += `${hours}h `;
    if (minutes > 0) formatted += `${minutes}m `;
    if (seconds > 0 && hours === 0) formatted += `${seconds}s`;
    return formatted.trim();
  }, []);

  const getCallTypeIcon = (type: string) => {
    switch (type) {
      case "INCOMING":
        return { icon: "call-received", color: "#4CAF50" }; // Green
      case "OUTGOING":
        return { icon: "call-made", color: "#2196F3" }; // Blue
      case "MISSED":
        return { icon: "call-missed", color: "#F44336" }; // Red
      case "VOICEMAIL":
        return { icon: "voicemail", color: "#9C27B0" }; // Purple
      case "REJECTED":
        return { icon: "call-end", color: "#FF9800" }; // Orange
      case "BLOCKED":
        return { icon: "block", color: "#E91E63" }; // Pink
      case "ANSWERED_EXTERNALLY":
        return { icon: "call", color: "#3F51B5" }; // Indigo
      default:
        return { icon: "help-outline", color: "#757575" }; // Grey
    }
  };

  const handleMakeCall = () => {
    // Ensure the number is in correct format (remove spaces or extra symbols if needed)
    const phoneNumber = contact?.phoneNumber?.replace(/\s+/g, "");
    ImmediatePhoneCall.immediatePhoneCall(phoneNumber);
  };

  /** Navigate to Add/Edit Contact Screen */
  const handleEditOrSaveContact = async () => {
    if (contact?.recordID) {
      const uniqueNumbers = [
        ...new Set(
          contact.phoneNumbers.map((item: any) =>
            stripToLast10Digits(item.number)
          )
        ),
      ];
      console.log(uniqueNumbers, "fff");
      if (uniqueNumbers.length > 1) {
        Alert.alert(
          "Info",
          "Edit is not supported yet for multiple unique numbers!"
        );
        return;
      }
      console.log("updatedddd",contact?.recordID);
      const contactDetails = await fetchContactById(contact?.recordID);
      if(!contactDetails){
        Alert.alert("Error","Something went wrong please try again")
        navigation.navigate(SCREEN_NAMES.authenticCaller);
        return
      }
      console.log(contactDetails,'fetecehd contact')
      navigation.navigate(SCREEN_NAMES.addContact, { contact: contactDetails });
    } else {
      console.log("addd");
      navigation.navigate(SCREEN_NAMES.addContact, {
        contact: {
          givenName: contact?.displayName || contact?.name || "",
          phoneNumbers: [
            {
              label: "Mobile",
              number: contact?.phoneNumber || "",
            },
          ],
          emailAddresses: [
            {
              label: "work",
              email: contact?.email || "",
            },
          ],
          imageUri: contact?.profileImage || null,
          recordID: contact?.recordID,
        },
      });
    }
  };

  /**
   * 📞 Initiate a phone call using the device's dialer
   */
  const makePhoneCall = async () => {
    const phoneNumber = updatedContact?.phoneNumber;
    if (!phoneNumber) {
      Alert.alert("Phone number not available");
      return;
    }

    const url = `tel:${phoneNumber}`;
    const supported = await Linking.canOpenURL(url);

    if (supported) {
      await Linking.openURL(url);
    } else {
      Alert.alert("Unable to make a phone call on this device.");
    }
  };

  /**
   * 💬 Launch the default SMS app with the contact number
   */
  const sendTextMessage = async () => {
    const phoneNumber = updatedContact?.phoneNumber;
    if (!phoneNumber) {
      Alert.alert("Phone number not available");
      return;
    }

    const url = `sms:${phoneNumber}`;
    const supported = await Linking.canOpenURL(url);

    if (supported) {
      await Linking.openURL(url);
    } else {
      Alert.alert("Unable to send a message on this device.");
    }
  };

  const renderCallerHistoryItem = ({ item }: { item: any }) => {
    const { icon, color } = getCallTypeIcon(item.type);
    const formattedTime = formatCallTime(item?.timestamp);
    const formattedDuration = formatDuration(item?.duration);
    return (
      <View style={styles.callItem}>
        <Icon name={icon} size={20} color={color} style={styles.callTypeIcon} />
        <View style={styles.callDetailsView}>
          <Text style={styles.callTime}>{formattedTime}</Text>
          <Text style={styles.callDetails}>
            {updatedContact?.displayName || item?.name || "Unknown"} •{" "}
            {item?.type.charAt(0).toUpperCase() + item?.type.slice(1)}
            {formattedDuration ? ` • ${formattedDuration}` : ""}
          </Text>
        </View>
      </View>
    );
  };

  const renderHeaderSection = () => (
    <View style={styles.header}>
      <TouchableOpacity onPress={handleBackAction}>
        <Icon
          name="arrow-back"
          size={24}
          color={appColor.black}
          style={{ marginLeft: normalize(10) }}
        />
      </TouchableOpacity>
      <View style={{ flexDirection: "row", alignItems: "center" }}>
        {Platform.OS === "android" && resolvedRecordID && (
          <TouchableOpacity onPress={async () => await toggleFavorite()}>
            {isFavorite ? (
              <HeartFill style={{ marginRight: normalize(18) }} />
            ) : (
              <Heart style={{ marginRight: normalize(18) }} />
            )}
          </TouchableOpacity>
        )}

        {!isSavedContact && (
          <TouchableOpacity onPress={() => setShowOptions(!showOptions)}>
            <Icon1
              name="options-vertical"
              size={18}
              color={appColor.black}
              style={{ marginRight: normalize(8) }}
            />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );

  const renderProfileSection = () => (
    <View style={styles.profileContainer}>
      <View style={styles.contactRow}>
        <View style={styles.nameRow}>
          <Text style={styles.contactName}>
            {updatedContact?.displayName || updatedContact?.name || "Unknown"}{" "}
            {contactDetails?.is_verified_ind && (
              <Icon
                name="verified"
                size={16}
                color="green"
                style={{ marginLeft: 6 }}
              />
            )}
          </Text>
        </View>

        <View style={styles.numberRow}>
          <Text style={styles.contactNumber}>
            {updatedContact?.phoneNumber}
          </Text>
          {contactDetails?.is_verified_ind && (
            <Icon
              name="verified"
              size={14}
              color="green"
              style={styles.verifyBadgeNumber}
            />
          )}
        </View>
      </View>
    </View>
  );

  const renderActionButtons = () => (
    <View style={styles.actionButtons}>
      <View style={styles.actionButtonWrapper}>
        <TouchableOpacity style={styles.actionButton} onPress={handleMakeCall}>
          <Call />
        </TouchableOpacity>
        <Text style={styles.actionText}>Call</Text>
      </View>

      <View style={styles.actionButtonWrapper}>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={handleEditOrSaveContact}
        >
          {isSavedContact || resolvedRecordID ? (
            <EditContact />
          ) : (
            <AddContact />
          )}
        </TouchableOpacity>
        <Text style={styles.actionText}>
          {isSavedContact && resolvedRecordID ? "Edit" : "Save"}
        </Text>
      </View>

      <View style={styles.actionButtonWrapper}>
        <TouchableOpacity style={styles.actionButton} onPress={sendTextMessage}>
          <Message />
        </TouchableOpacity>
        <Text style={styles.actionText}>Message</Text>
      </View>
    </View>
  );

  return (
    <TouchableWithoutFeedback
      onPress={() => {
        if (showOptions) setShowOptions(false);
      }}
    >
      <SafeAreaView style={styles.container}>
        <View style={styles.headerSection}>
          {renderHeaderSection()}

          <View style={styles.imageWrapper}>
            {updatedContact?.profileImage ? (
              <Image
                source={{ uri: updatedContact?.profileImage }}
                style={styles.profileImage}
              />
            ) : (
              <View
                style={
                  updatedContact?.displayName || updatedContact?.name
                    ? styles.fallbackAvatar
                    : styles.personIconView
                }
              >
                {updatedContact?.displayName || updatedContact?.name ? (
                  <Text
                    style={styles.initials}
                    numberOfLines={1}
                    ellipsizeMode="tail"
                  >
                    {(updatedContact?.displayName || updatedContact?.name)
                      ?.charAt(0)
                      .toUpperCase()}
                  </Text>
                ) : (
                  <Icon
                    name="person"
                    size={60}
                    color={appColor.white}
                    style={styles.personIcon}
                  />
                )}
              </View>
            )}

            {contactDetails?.is_verified_ind && (
              <Icon
                name="verified"
                size={20}
                color="green"
                style={styles.verifyBadge}
              />
            )}
          </View>
        </View>
        {showOptions && (
          <View style={styles.optionsContainer}>
            {!isSavedContact && (
              <TouchableOpacity
                style={styles.optionItem}
                onPress={() => {
                  setReportUIVisible(true);
                  setShowOptions(false);
                }}
              >
                <Icon
                  name="report-gmailerrorred"
                  size={20}
                  color={appColor.red}
                  style={styles.optionIcon}
                />
                <Text style={styles.optionText}>Report Profile</Text>
              </TouchableOpacity>
            )}

            {/* Block */}
            {/* <TouchableOpacity
              style={styles.optionItem}
              // onPress={handleBlockContact}
              onPress={() => setShowOptions(false)} //check with the lib for block
            >
              <Icon
                name="block"
                size={20}
                color={appColor.red}
                style={styles.optionIcon}
              />
              <Text style={styles.optionText}>Block</Text>
            </TouchableOpacity> */}
          </View>
        )}

        {renderProfileSection()}
        {reportUIVisible && (
          <View style={styles.reportContainer}>
            {/* Row: Title + Dropdown */}
            <View style={styles.reportHeaderRow}>
              {/* Left: Icon + Title */}
              <View style={styles.titleWithIcon}>
                <Report style={{ marginRight: 4 }} />
                <Text style={styles.reportTitle}>
                  Report a Suspicious Caller
                </Text>
              </View>

              {/* Right: Dropdown */}
              <Dropdown
                style={styles.dropdownBox}
                data={[
                  { label: "Misleading or Scam", value: "misleading" },
                  { label: "Nudity or Sexual Content", value: "nudity" },
                  { label: "False Information", value: "false_info" },
                  { label: "Violence", value: "violence" },
                  { label: "Impersonating Someone", value: "impersonation" },
                ]}
                labelField="label"
                valueField="value"
                placeholder="Category"
                value={reportCategory}
                onChange={(item) => {
                  setReportCategory(item.value);
                }}
                selectedTextStyle={styles.itemTextStyle}
                itemTextStyle={styles.itemTextStyle}
                containerStyle={styles.dropdownContainer}
                placeholderStyle={styles.placeholderText}
              />
            </View>

            {/* Message Input */}
            <View style={styles.inputContainer}>
              <TextInput
                placeholder="Reason (optional)..."
                value={reportMessage}
                onChangeText={setReportMessage}
                style={styles.textInput}
                multiline
                maxLength={200}
              />
              <Text style={styles.charCount}>
                {String(reportMessage?.length)?.padStart(2, "0")}/200
              </Text>
            </View>
            {/* Buttons */}
            <View style={styles.buttonsRow}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => {
                  setReportUIVisible(false);
                  setReportCategory("");
                  setReportMessage("");
                }}
              >
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.reportButton,
                  {
                    backgroundColor:
                      reportCategory !== "" && reportMessage?.trim() !== ""
                        ? appColor.red
                        : appColor.disableaGrey,
                  },
                ]}
                onPress={() => {
                  if (reportCategory === "" || reportMessage?.trim() === "")
                    return;
                  handleReportSpam();
                  setReportUIVisible(false);
                  setReportCategory("");
                  setReportMessage("");
                }}
                disabled={reportCategory === "" || reportMessage?.trim() === ""}
              >
                <Text style={styles.reportText}>Report</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Action Buttons */}
        {(!isSavedContact || resolvedRecordID) && renderActionButtons()}

        {/* Call History Section */}
        <View style={styles.historyContainer}>
          <Text style={styles.historyTitle}>Call History</Text>

          {callHistory?.length > 0 ? (
            <FlatList
              data={callHistory?.slice(0, 4)}
              renderItem={renderCallerHistoryItem}
              keyExtractor={(item, index) => item.id || index.toString()}
              ItemSeparatorComponent={() => <View style={styles.seperator} />}
              style={{ maxHeight: 200 }}
            />
          ) : (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No call history available</Text>
            </View>
          )}

          {callHistory?.length > 4 && (
            <TouchableOpacity onPress={() => setShowFullHistoryModal(true)}>
              <Text style={styles.viewAll}>View all</Text>
            </TouchableOpacity>
          )}
        </View>
        <Modal
          visible={showFullHistoryModal}
          animationType="slide"
          onRequestClose={() => setShowFullHistoryModal(false)}
        >
          <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }}>
            {/* Header */}
            <View style={styles.modalHeader}>
              {/* Back icon */}
              <TouchableOpacity onPress={() => setShowFullHistoryModal(false)}>
                <Icon
                  name="arrow-back"
                  size={24}
                  color={appColor.black}
                  style={{ marginLeft: normalize(10) }}
                />
              </TouchableOpacity>

              {/* Title Section */}
              <View style={styles.titleWrapper}>
                <Text style={styles.modalTitle}>
                  {updatedContact?.displayName ||
                    contact?.displayName ||
                    contact?.phoneNumber}
                </Text>
                <Text style={styles.callHistorySubtitle}>Call History</Text>
              </View>

              {/* Placeholder for spacing */}
              <View style={{ width: 24 }} />
            </View>

            {/* Call History List */}
            <FlatList
              data={callHistory}
              renderItem={renderCallerHistoryItem}
              keyExtractor={(item, index) => item.id || index.toString()}
              ItemSeparatorComponent={() => <View style={styles.seperator} />}
              contentContainerStyle={{ padding: 16 }}
            />
          </SafeAreaView>
        </Modal>
      </SafeAreaView>
    </TouchableWithoutFeedback>
  );
};

export default ContactDetails;
