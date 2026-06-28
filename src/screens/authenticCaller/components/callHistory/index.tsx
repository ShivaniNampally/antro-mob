import React, {
  useEffect,
  useState,
  useRef,
  useMemo,
  useCallback,
} from "react";
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  Platform,
  NativeModules,
  Alert,
  ActivityIndicator,
} from "react-native";
import Contacts from "react-native-contacts";
import Icon from "react-native-vector-icons/MaterialIcons";
import moment from "moment";
import { useDispatch } from "react-redux";
import { useTranslation } from "react-i18next";
import { check, PERMISSIONS, request, RESULTS } from "react-native-permissions";
import ImmediatePhoneCall from "react-native-immediate-phone-call";
import FastImage from "react-native-fast-image";

// Local Imports
import styles from "../../styles";
import { getCallHistory } from "./callLogs";
import { SCREEN_NAMES } from "../../../../constants";
import { appColor } from "../../../../constants/colors";
import { normalize } from "../../../../utils/normalize";
import {
  buildContactMap,
  handleTokenExpiry,
  // normalizePhoneNumber,
} from "../../../../utils/functions";
import { ContactsListProps } from "../contactsList/IContactlistInterface";
import { setContactsPermission } from "../../../../redux/reducers/permissions";
import { showSettingsAlert } from "../../../../utils/permissions";
import { requestCallLogPermissions } from "./permissions";
import { apiService } from "../../../../api/apiservice";
import { Config } from "../../../../api/config";
import { Toast } from "native-base";
import { Call1, Spam } from "../../../../assets/svg";
import { useFocusEffect } from "@react-navigation/native";

const { CallLogsModule } = NativeModules;
const PAGE_SIZE = 50;

const CallHistory: React.FC<ContactsListProps> = ({
  searchQuery,
  navigation,
}) => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const hasFetchedDataRef = useRef(false);

  const [callLogs, setCallLogs] = useState<any[]>([]);
  const [filteredCallLogs, setFilteredCallLogs] = useState<any[]>([]);
  const [contactList, setContactList] = useState<any[]>([]);
  const [visibleLogs, setVisibleLogs] = useState<any[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const colorMap = useRef<Record<string, string>>({});
  const [apiData, setApidata] = useState();
  const [hasMoreLogs, setHasMoreLogs] = useState(true);
  const [isFetchingMore, setIsFetchingMore] = useState(false);
  const fetchedAPICache = useRef(new Map());
  const [hasContactsAccess, setHasContactsAccess] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    requestContactsPermission();
  }, []);

  useFocusEffect(
    useCallback(() => {
      const onScreenFocus = async () => {
        if (!hasContactsAccess) {
          console.log("⛔ Contact permission not granted. Skipping fetch.");
          return;
        }

        if (!hasFetchedDataRef.current) {
          hasFetchedDataRef.current = true;

          // Fetch contacts
          const updatedContacts = await Contacts.getAll();
          setContactList(updatedContacts);

          setCallLogs([]);
          setFilteredCallLogs([]);
          setHasMoreLogs(true);
          fetchedAPICache.current.clear();

          // Fetch call logs (page 1)
          await fetchCallHistory(1, updatedContacts);
        } else {
          console.log("✅ Skipping fetch — already loaded once.");
        }
      };

      onScreenFocus();

      return () => {
        hasFetchedDataRef.current = false; // reset on screen blur
      };
    }, [hasContactsAccess])
  );

  useEffect(() => {
    if (searchQuery) {
      filterCallHistory(searchQuery);
    }
  }, [searchQuery]);

  useEffect(() => {
    setVisibleLogs(filteredCallLogs);
  }, [filteredCallLogs]);

  const normalizePhoneNumber = (phoneNumber?: string): string => {
    if (!phoneNumber) return "";

    const digitsOnly = phoneNumber?.replace(/[^\d]/g, "");

    if (phoneNumber?.startsWith("+91") && digitsOnly?.length === 12) {
      // Already correctly formatted
      return "+91" + digitsOnly?.slice(-10);
    } else if (digitsOnly?.startsWith("91") && digitsOnly?.length === 12) {
      // Missing '+'
      return `+${digitsOnly}`;
    } else if (digitsOnly?.length === 10) {
      // Local number
      return `+91${digitsOnly}`;
    } else if (
      digitsOnly?.length > 10 &&
      digitsOnly?.endsWith(digitsOnly?.slice(-10))
    ) {
      // Just in case extra characters/prefix exist
      return `+91${digitsOnly?.slice(-10)}`;
    }
    // Fallback — could return raw cleaned number or empty string
    return `+91${digitsOnly}`;
  };

  const stripToLast10Digits = (phone: string = ""): string => {
    const digitsOnly = phone.replace(/\D/g, ""); // Remove non-digit characters
    return digitsOnly.slice(-10); // Take last 10 digits
  };

  const normalizeWithCountryCode = (number: string): string =>
    number ? "91" + number.replace(/\D/g, "").slice(-10) : "";

  const handleRefresh = async () => {
    setHasMoreLogs(true);
    setCurrentPage(1);
    setIsRefreshing(true);
    try {
      setCallLogs([]);
      setFilteredCallLogs([]);
      await fetchCallHistory(1);
    } finally {
      setIsRefreshing(false);
    }
  };
  /** Request Permissions for Contacts and Call Logs */
  const requestContactsPermission = async () => {
    const callLogPermissionGranted = await requestCallLogPermissions();

    const permissionType =
      Platform.OS === "ios"
        ? PERMISSIONS.IOS.CONTACTS
        : PERMISSIONS.ANDROID.READ_CONTACTS;

    const contactsPermissionStatus = await check(permissionType);

    if (contactsPermissionStatus === RESULTS.GRANTED) {
      setHasContactsAccess(true); // ✅ triggers useFocusEffect

      if (callLogPermissionGranted) {
        // await fetchCallHistory(1);
      } else {
        setIsLoading(false);
      }
    } else {
      const contactsRequestResult = await request(permissionType);
      if (contactsRequestResult === RESULTS.GRANTED) {
        setHasContactsAccess(true);
        if (callLogPermissionGranted) {
          // await fetchCallHistory(1);
        } else {
          setIsLoading(false);
        }
      } else {
        showSettingsAlert("Contacts");
        setIsLoading(false);
      }
    }
  };

  /** Fetch Contacts */
  const fetchContacts = useCallback(async () => {
    try {
      const contacts = await Contacts.getAll();
      setContactList(contacts);
    } catch (error) {
      console.error("Error fetching contacts:", error);
    }
  }, []);
  const fetchContactDetailsFromAPI = async (phoneNumber: string) => {
    const formattedNumber = phoneNumber?.startsWith("+91")
      ? phoneNumber
      : `+91${phoneNumber}`;

    try {
      const response = await apiService.post({
        endPoint: `${Config.BaseURL}${Config.EndPoints.ContactIdentity}`,
        withCredentials: true,
        payload: { contact_identifier: formattedNumber },
      });

      if (response?.status === 200) {
        return response?.data?.data;
      }

      return null; // or undefined if no data but no error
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

      return null; // ensure consistent return on failure
    }
  };

  const fetchCallHistory = useCallback(
    async (page: number = 1, contactsOverride?: any[]) => {
      if (page > 1) setIsFetchingMore(true);
      else setIsLoading(true);

      try {
        const logs = await getCallHistory();
        const start = (page - 1) * PAGE_SIZE;
        const end = start + PAGE_SIZE;
        const paginatedLogs = logs?.slice(start, end);

        if (!paginatedLogs || paginatedLogs.length === 0) {
          setHasMoreLogs(false);
          return;
        }
        const contactsToUse = contactsOverride || contactList;
        const contactMap = buildContactMap(contactsToUse);

        const apiDataList = await Promise.all(
          paginatedLogs?.map(async (log: any) => {
            const normalized = normalizePhoneNumber(log?.phoneNumber);
            if (fetchedAPICache.current.has(normalized)) {
              return fetchedAPICache.current.get(normalized);
            }
            const data = await fetchContactDetailsFromAPI(normalized);
            fetchedAPICache.current.set(normalized, data);
            return data;
          })
        );

        const mergedLogs = paginatedLogs?.map((log: any, index: any) => {
          const normalizedLogNumber = normalizePhoneNumber(log?.phoneNumber);
          const contactData =
            contactMap.get(stripToLast10Digits(log?.phoneNumber)) ||
            contactMap.get(normalizedLogNumber) ||
            contactMap.get(log?.phoneNumber) ||
            contactMap.get(normalizeWithCountryCode(log?.phoneNumber)) ||
            {};
          const apiData = apiDataList[index] || {};
          const apiName =
            apiData?.is_verified_ind && apiData?.name_nn !== "Unknown"
              ? apiData.name_nn
              : undefined;

          const logNumber = log?.phoneNumber ?? "";
          const logLast10 = stripToLast10Digits(logNumber);
          const logWithCountry = normalizeWithCountryCode(logNumber);

          const matchedPhoneNumberObj = contactData?.phoneNumbers?.find(
            (phone) => {
              const contactNum = phone.number;
              const contactLast10 = stripToLast10Digits(contactNum);
              const contactWithCountry = normalizeWithCountryCode(contactNum);

              return (
                contactLast10 === logLast10 ||
                contactWithCountry === logNumber ||
                logWithCountry === contactWithCountry
              );
            }
          );
          return {
            ...log,
            displayName: contactData?.displayName || apiName || log.phoneNumber,
            profileImage:
              contactData?.profileImage || apiData?.profile_picture || null,
            recordID: contactData?.recordID || null,
            phoneNumbers: contactData?.phoneNumbers || [
              { label: "mobile", number: log?.phoneNumber },
            ],
            phoneNumber: matchedPhoneNumberObj?.number || log?.phoneNumber,
            is_verified_ind: apiData?.is_verified_ind || false,
            last_seen: apiData?.last_seen || null,
            is_spam_ind: apiData?.is_spam_ind,
            type: mapCallType(log?.rawType),
          };
        });
        // const groupedLogs = groupCallLogs(mergedLogs);
        const groupedLogs = mergedLogs;

        setCallLogs((prev) => {
          const mergedMap = new Map();

          // Add old logs first
          prev.forEach((log) => {
            mergedMap.set(log.phoneNumber, log);
          });

          // Update with new logs (they overwrite existing if same phoneNumber)
          groupedLogs.forEach((log: any) => {
            const existing = mergedMap.get(log.phoneNumber);
            // Only replace if log is newer (based on timestamp)
            if (
              !existing ||
              Number(log.timestamp) > Number(existing.timestamp)
            ) {
              mergedMap.set(log.phoneNumber, log);
            }
          });

          // Convert back to array
          return Array.from(mergedMap.values());
        });

        // setFilteredCallLogs((prev) => [...prev, ...groupedLogs]);

        // setFilteredCallLogs(groupedLogs);
        setFilteredCallLogs((prev) => {
          const logMap = new Map(
            prev.map((log) => [normalizePhoneNumber(log.phoneNumber), log])
          );

          groupedLogs.forEach((log: any) => {
            const normalized = normalizePhoneNumber(log.phoneNumber);
            const existing = logMap.get(normalized);

            if (
              !existing ||
              Number(log.timestamp) > Number(existing.timestamp)
            ) {
              logMap.set(normalized, log); // overwrite with newer entry
            }
          });

          return Array.from(logMap.values());
        });
      } catch (error) {
        console.error("Error fetching call logs:", error);
      } finally {
        if (page > 1) setIsFetchingMore(false);
        else setIsLoading(false);
      }
    },
    [contactList]
  );

  const renderFooter = () => {
    if (!isFetchingMore) return null;

    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="small" color={appColor.darkGray} />
      </View>
    );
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

  /**
   * 📌 Group Call Logs by Phone Number & Contact Name
   * ✅ Ensures that multiple call logs from the same contact are grouped together
   */
  const groupCallLogs = useCallback((logs: any[]) => {
    return logs.reduce((acc: any[], log) => {
      const lastEntry = acc[acc.length - 1];
      if (
        lastEntry &&
        (lastEntry.phoneNumber === log.phoneNumber ||
          lastEntry.name === log.name)
      ) {
        lastEntry.count += 1;
      } else {
        acc.push({ ...log, count: 1 });
      }
      return acc;
    }, []);
  }, []);

  /** Filter Call History Based on Search Query */
  const filterCallHistory = useCallback(
    (query: string) => {
      if (!query.trim()) {
        setFilteredCallLogs(callLogs);
        return;
      }

      const lowerQuery = query.toLowerCase().trim();
      const isNumericQuery = /^\d+$/.test(query);
      const filtered = callLogs.filter((log) => {
        const logName = log?.name ? log.name.toLowerCase() : "";
        const formattedNumber = log?.phoneNumber
          ? log?.phoneNumber?.replace(/\D/g, "")
          : "";

        return isNumericQuery
          ? formattedNumber.includes(query?.replace(/\D/g, ""))
          : logName.includes(lowerQuery);
      });
      setFilteredCallLogs(filtered);
    },
    [callLogs]
  );

  /** Format Call Time */
  const formatCallTime = useCallback((timestamp: string) => {
    const time = moment(Number(timestamp));
    const now = moment();

    if (time.isSame(now, "day")) {
      return time.format("h:mm A");
    } else if (time.isSame(now.subtract(1, "day"), "day")) {
      return `Yesterday ${time.format("h:mm A")}`;
    } else if (time.isSame(now, "week")) {
      return time.format("ddd h:mm A");
    } else {
      return time.format("D MMM h:mm A");
    }
  }, []);

  /** Format Call Duration */
  const formatDuration = useCallback((duration: number | undefined) => {
    if (!duration || duration <= 0) return "0s";

    const hours = Math.floor(duration / 3600);
    const minutes = Math.floor((duration % 3600) / 60);
    const seconds = duration % 60;

    let formattedDuration = "";
    if (hours > 0) formattedDuration += `${hours}hr `;
    if (minutes > 0) formattedDuration += `${minutes}m `;
    if (seconds > 0 && hours === 0) formattedDuration += `${seconds}s`;
    return formattedDuration.trim();
  }, []);

  /**
   * Delete call log from history
   */
  const handleDeleteCallLog = (phoneNumber: string) => {
    Alert.alert(
      "Delete Call Log",
      "Are you sure you want to delete this call log?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          onPress: () => {
            setCallLogs((prev) =>
              prev?.filter((log) => log?.phoneNumber !== phoneNumber)
            );
            setFilteredCallLogs((prev) =>
              prev?.filter((log) => log?.phoneNumber !== phoneNumber)
            );

            // Step 2: Async deletion without blocking UI
            setTimeout(async () => {
              try {
                await CallLogsModule.deleteCallLog(phoneNumber);
              } catch (error) {
                console.error("Error deleting call log:", error);
                Alert.alert("Failed", "Could not delete call log.");
              }
            }, 0); // Run after current UI frame
          },
          style: "destructive",
        },
      ]
    );
  };

  /** Handle Call Log Click - Navigate to Details */
  const handleCallLogClick = (item: any) => {
    navigation.navigate(SCREEN_NAMES.contactDetails, {
      contact: item,
    });
  };

  /** Handle Load More for Pagination */
  const handleLoadMore = () => {
    if (isLoading || !hasMoreLogs) return;

    const nextPage = currentPage + 1;
    setCurrentPage(nextPage);
    fetchCallHistory(nextPage);
  };

  /** Determine Call Type Icon & Color */
  const getCallType = (type: string, name: string) => {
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

  const handleCallPress = useCallback((phoneNumber: string) => {
    ImmediatePhoneCall.immediatePhoneCall(phoneNumber.replace(/\s+/g, ""));
  }, []);

  /** Get Contact Image or Generate Placeholder */
  // const getContactVisual = useMemo(() => {
  //   const visualCache = new Map<string, JSX.Element>();
  //   return (phoneNumber: string, name?: string, item?: any) => {
  //     const normalizedPhoneNumber = normalizePhoneNumber(phoneNumber);
  //     if (visualCache.has(normalizedPhoneNumber)) {
  //       return visualCache.get(normalizedPhoneNumber)!;
  //     }
  //     const contact = contactList.find((c) =>
  //       c.phoneNumbers.some(
  //         (p: any) => normalizePhoneNumber(p.number) === normalizedPhoneNumber
  //       )
  //     );

  //     const imageUri = item?.profileImage || contact?.thumbnailPath;
  //     const bgColor =
  //       colorMap.current[normalizedPhoneNumber] || appColor.LightBlue;
  //     const visual = (
  //       <View style={[styles.profileInitial, { backgroundColor: bgColor }]}>
  //         {imageUri ? (
  //           <FastImage
  //             source={{ uri: imageUri }}
  //             style={[styles.profileInitial, styles.imageOverlay]}
  //           />
  //         ) : item?.is_spam_ind ? (
  //           <Spam />
  //         ) : name && !/\d/.test(name) ? (
  //           <Text style={styles.profileInitialText}>
  //             {name.charAt(0).toUpperCase()}
  //           </Text>
  //         ) : (
  //           <Icon name="person" size={25} color={appColor.white} />
  //         )}

  //         {item?.last_seen && (
  //           <Text
  //             style={styles.lastSeenText}
  //             numberOfLines={1}
  //             ellipsizeMode="tail"
  //           >
  //             {moment(item?.last_seen).fromNow()}
  //           </Text>
  //         )}

  //         {item?.is_verified_ind && (
  //           <Icon
  //             name="verified"
  //             size={15}
  //             color="green"
  //             style={styles.verifyBadge}
  //           />
  //         )}
  //       </View>
  //     );
  //     visualCache.set(normalizedPhoneNumber, visual);
  //     return visual;
  //   };
  // }, [contactList]);
  const getContactVisual = (phoneNumber: string, name?: string, item?: any) => {
    const normalizedPhoneNumber = normalizePhoneNumber(phoneNumber);
    const contact = contactList.find((c) =>
      c.phoneNumbers.some(
        (p: any) => normalizePhoneNumber(p.number) === normalizedPhoneNumber
      )
    );

    const imageUri = item?.profileImage || contact?.thumbnailPath;
    const bgColor =
      colorMap.current[normalizedPhoneNumber] || appColor.LightBlue;

    return (
      <View style={[styles.profileInitial, { backgroundColor: bgColor }]}>
        {imageUri ? (
          <FastImage
            source={{ uri: imageUri }}
            style={[styles.profileInitial, styles.imageOverlay]}
          />
        ) : item?.is_spam_ind ? (
          <Spam />
        ) : name && !/\d/.test(name) ? (
          <Text style={styles.profileInitialText}>
            {name.charAt(0).toUpperCase()}
          </Text>
        ) : (
          <Icon name="person" size={25} color={appColor.white} />
        )}

        {item?.last_seen && (
          <Text
            style={styles.lastSeenText}
            numberOfLines={1}
            ellipsizeMode="tail"
          >
            {moment(item?.last_seen).fromNow()}
          </Text>
        )}

        {item?.is_verified_ind && (
          <Icon
            name="verified"
            size={15}
            color="green"
            style={styles.verifyBadge}
          />
        )}
      </View>
    );
  };


  /** Render Call Item */
  const renderCallItem = useCallback(
    ({ item }: any) => {
      const { icon, color } = getCallType(item.type, item.name);
      return (
        <TouchableOpacity
          style={styles.callItem}
          onLongPress={() => handleDeleteCallLog(item.phoneNumber)}
          onPress={() => handleCallLogClick(item)}
        >
          <View style={styles.profileContainer}>
            {getContactVisual(item.phoneNumber, item.displayName, item)}
          </View>
          <View style={styles.callDetails}>
            <Text
              style={styles.callName}
              numberOfLines={1}
              ellipsizeMode="tail"
            >
              {item?.displayName || item.phoneNumber}
              {item.count > 1 ? ` (${item.count})` : ""}
            </Text>
            <View style={styles.extraRow}>
              <Icon name={icon} size={20} color={color} />
              <Text style={styles.callTime}>
                {formatCallTime(item?.timestamp)}
              </Text>
              <View style={styles.dot} />
              <Text style={styles.callDuration}>
                {formatDuration(item?.duration)}
              </Text>
            </View>
          </View>
          <TouchableOpacity
            style={styles.callIcon}
            onPress={() => handleCallPress(item.phoneNumber)}
          >
            <Call1 />
          </TouchableOpacity>
        </TouchableOpacity>
      );
    },
    [contactList]
  );

  const showLoadingState = () => {
    if (isLoading && callLogs?.length === 0) {
      // Show spinner only when first loading and no logs yet
      return (
        <View style={styles.emptyContainer}>
          <ActivityIndicator size="large" color={appColor.darkGray} />
          <Text style={styles.emptyTitle}>Loading call history...</Text>
        </View>
      );
    }

    if (!isLoading && callLogs?.length === 0) {
      // Show empty state if finished loading and no logs exist
      return (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyTitle}>No Call Logs Available</Text>
        </View>
      );
    }

    // Show empty search result if there are logs, but nothing matches the query
    return (
      <View style={styles.emptyContainer}>
        <View style={styles.emptyView}>
          <Icon
            name="search"
            size={50}
            color={appColor.greyText}
            style={[styles.searchIcon, { marginBottom: normalize(14) }]}
          />
          <Text style={styles.emptyTitle}>
            {t("Texts.AuthenticCaller.NoResults", { searchQuery })}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {!isLoading && visibleLogs?.length > 0 ? (
        <FlatList
          data={visibleLogs}
          keyExtractor={(item, index) => item.UUID || index.toString()}
          renderItem={renderCallItem}
          initialNumToRender={10}
          maxToRenderPerBatch={5}
          updateCellsBatchingPeriod={30}
          windowSize={5}
          removeClippedSubviews={true}
          style={{ marginTop: normalize(10) }}
          ItemSeparatorComponent={() => <View style={styles.seperator} />}
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.5}
          ListFooterComponent={renderFooter}
          refreshing={isRefreshing}
          onRefresh={handleRefresh}
        />
      ) : (
        showLoadingState()
      )}

      {/* Floating Action Button */}
      <TouchableOpacity
        style={styles.floatingButton}
        onPress={() => navigation.navigate(SCREEN_NAMES.dialerScreen)}
      >
        <Icon name="dialpad" size={30} color={appColor.white} />
      </TouchableOpacity>
    </View>
  );
};

export default CallHistory;
