import React, { useCallback, useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  SafeAreaView,
  TouchableOpacity,
  RefreshControl,
  BackHandler,
  Image,
  Modal,
  Platform,
  Alert,
  SectionList,
  ActivityIndicator,
} from "react-native";
import LinearGradient from "react-native-linear-gradient";
import { Toast } from "native-base";
import { useDispatch, useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import ReactNativeBiometrics, { BiometryTypes } from "react-native-biometrics";
import FastImage from "react-native-fast-image";

import { styles } from "./styles";
import Header from "../../components/header";
import {
  Cross1,
  Exclamation,
  RightArrrow,
  Shield,
  TickDouble,
  UserIcon,
  VerifiedTick,
} from "../../assets/svg";
import { apiService } from "../../api/apiservice";
import { Config, Config as Configuration } from "../../api/config";
import { appColor } from "../../constants/colors";
import { Notifications, PendingRequest } from "./INotificationInterface";
import {
  setActiveBottomTabIndex,
  setIsUserLoggedOut,
  updateUserDataField,
} from "../../redux/reducers/login";
import CreateProfileSkeleton from "../../components/skeleton/profileSkeleton";
import { SCREEN_NAMES } from "../../constants";
import {
  formatDateLabel,
  formatEventsDateTime,
  formatTimeToAMPM,
  handleTokenExpiry,
  navigateToNotificationType,
  resetNavigationFlow,
  timeAgo,
} from "../../utils/functions";
import { ActionSheet, Button, GradientText, NumberPad } from "../../components";
import Ionicons from "react-native-vector-icons/Ionicons";
import { normalize } from "../../utils/normalize";

const Notification = ({ navigation, route }: any) => {
  const { comingFrom } = route?.params || "";
  const { access, user_data } = useSelector((state: any) => state.login);
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const [notifications, setNotifications] = useState<Notifications[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState("general");
  const [showDeclineModal, setShowDeclineModal] = useState(false);
  const [showAcceptModal, setShowAcceptModal] = useState(false);
  const [showApproveModal, setShowApproveModal] = useState(false);
  const [pendingRequests, setPendingRequests] = useState<PendingRequest[]>([]);
  const [unreadCount, setUnreadCount] = useState();
  const [passcode, setPasscode] = useState("");
  const [passcodeError, setPasscodeError] = useState("");
  const [isPasscodeModalVisible, setIsPasscodeModalVisible] = useState(false);
  const [isActionDisabled, setIsActionDisabled] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [isFetchingMore, setIsFetchingMore] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<any>();
  const [showRequestSentModal, setShowRequestSentModal] = useState(false);
  const [senderImageLoaded, setSenderImageLoaded] = useState(false);
  const [receiverImageLoaded, setReceiverImageLoaded] = useState(false);

  useEffect(() => {
    const backAction = () => {
      navigation.navigate(SCREEN_NAMES.home);
      dispatch(setActiveBottomTabIndex(0));
      return true;
    };
    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      backAction
    );
    return () => backHandler.remove();
  }, []);
  useEffect(() => {
    if (comingFrom == "notification") {
      setActiveTab("pending");
    }
  }, [comingFrom]);
  useEffect(() => {
    fetchNotifications();
    fetchPendingRequests();
  }, []);
  useEffect(() => {
    const allProfileRead = notifications?.every(
      (notif) => notif?.is_read_ind === true
    );
    const allVerificationsRead = pendingRequests?.every(
      (req) => req?.is_read_ind === true
    );

    setIsActionDisabled(allProfileRead && allVerificationsRead);
  }, [notifications, pendingRequests]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchNotifications(1, true);
    fetchPendingRequests();
  }, []);
  useEffect(() => {
    const ws = new WebSocket(
      `${Config.BaseWsURL}ws/user_notifications/?token=${access}`
    );

    ws.onopen = () => {
      console.log("Connected to WebSocket Server!");
    };

    ws.onmessage = () => {
      fetchNotifications();
      fetchPendingRequests();
    };

    ws.onerror = (e) => {
      console.error("WebSocket Error: ", e.message);
    };

    ws.onclose = (e) => {
      console.log("Connection closed: ", e.code, e.reason);
    };

    return () => {
      ws.close();
    };
  }, []);
  const fetchNotifications = async (pageNum = 1, refreshing = false) => {
    if (refreshing) {
      setIsLoading(true);
    } else {
      setIsFetchingMore(true);
    }

    try {
      const response = await apiService.get({
        endPoint: `${Configuration.BaseURL}${Configuration.EndPoints.NotificationList}?page=${pageNum}`,
        withCredentials: true,
      });

      if (response?.status === 200) {
        const nextPageUrl = response?.data?.next;
        const notificationData = response?.data?.results || {};
        const notificationItems = notificationData?.notifications || [];
        const unreadCount = notificationData?.unread_count || 0;

        if (pageNum === 1) {
          setNotifications(notificationItems);
        } else {
          setNotifications((prev) => [...prev, ...notificationItems]);
        }

        setUnreadCount(unreadCount);
        setPage(pageNum);
        setHasMore(!!nextPageUrl);
      } else {
        Toast.show({
          description: t("Texts.Common.ErrorMessage"),
        });
      }
    } catch (error: any) {
      if (error?.response?.status === 401) {
        handleTokenExpiry(navigation);
      } else {
        Toast.show({
          description:
            JSON.stringify(error?.response?.data?.message) ||
            t("Texts.Common.ErrorMessage"),
        });
      }
    } finally {
      setIsLoading(false);
      setRefreshing(false);
      setIsFetchingMore(false);
    }
  };

  const markAsRead = async (notification: Notifications) => {
    if (!notification?.is_read_ind) {
      await apiService
        .post({
          endPoint: `${Configuration.BaseURL}${Configuration.EndPoints.NotificationRead}${notification?.notification_id}/`,
          withCredentials: true,
          payload: {},
        })
        .then((response) => {
          if (response?.status === 200) {
            setNotifications((prevNotifications) =>
              prevNotifications.map((notify) => {
                if (notify.notification_id === notification.notification_id) {
                  return { ...notify, is_read_ind: true };
                }
                return notify;
              })
            );
            navigateToNotificationType(notification, navigation);
          }
        })
        .catch((error) => {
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
    } else {
      navigateToNotificationType(notification, navigation);
    }
  };
  const markAllAsRead = async () => {
    await apiService
      .post({
        endPoint: `${Configuration.BaseURL}${Configuration.EndPoints.NotificationAllRead}`,
        withCredentials: true,
        payload: {},
      })
      .then(async (response) => {
        if (response?.status === 200) {
          await fetchNotifications();
          await fetchPendingRequests();
        }
      })
      .catch((error) => {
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
  const fetchPendingRequests = async () => {
    await apiService
      .get({
        endPoint: `${Configuration.BaseURL}${Configuration.EndPoints.GetPendingList}`,
        withCredentials: true,
      })
      .then((response) => {
        setRefreshing(false);
        setIsLoading(false);
        if (response?.status === 200) {
          setPendingRequests(response?.data?.data);
        }
      })
      .catch((error) => {
        setRefreshing(false);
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
  const PendingRequestMarkRead = async (Verfication_id: any) => {
    await apiService
      .post({
        endPoint: `${Configuration.BaseURL}${Configuration.EndPoints.ReadPendingRequest}${Verfication_id}/`,
        withCredentials: true,
        payload: {},
      })
      .then(async (response) => {
        if (response?.status === 200) {
          setPendingRequests((prevNotifications) =>
            prevNotifications.map((notify) => {
              if (notify?.verification_id === Verfication_id) {
                return { ...notify, is_read_ind: true };
              }
              return notify;
            })
          );
        }
      })
      .catch((error) => {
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
  const handleRequestAction = async (
    action: string,
    passAccept: boolean = false
  ) => {
    if (action === "accept") {
      setShowAcceptModal(false);
      let isBiometricAuthenticated: boolean = false;
      if (!passAccept) {
        const biometricResult = await authenticateWithBiometrics();
        if (typeof biometricResult === "boolean") {
          isBiometricAuthenticated = biometricResult;
        }
      }
      if (!isBiometricAuthenticated && !passAccept) {
        await handlePasscodeChange();
      }

      if (isBiometricAuthenticated || passAccept) {
        await apiService
          .post({
            endPoint: `${Configuration.BaseURL}${Configuration.EndPoints.RequestAction}${selectedRequest?.verification_id}/`,
            withCredentials: true,
            payload: { action: action },
          })
          .then(async (response) => {
            if (response?.status === 200) {
              setShowApproveModal(true);
            }
          })
          .catch((error) => {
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
      }
    } else {
      await apiService
        .post({
          endPoint: `${Configuration.BaseURL}${Configuration.EndPoints.RequestAction}${selectedRequest?.verification_id}/`,
          withCredentials: true,
          payload: { action: action },
        })
        .then(async (response) => {
          setShowDeclineModal(false);
          if (response?.status === 200) {
            await fetchPendingRequests();
            await fetchNotifications();
          }
        })
        .catch((error) => {
          setShowDeclineModal(false);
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
    }
  };
  const handlePasscodeChange = async (key?: string): Promise<boolean> => {
    try {
      setPasscodeError("");

      if (!key || key?.length !== 1) return false;
      const currentPasscode = passcode || "";

      if (currentPasscode?.length > 6) return false;

      const newPasscode = currentPasscode + key;
      setPasscode(newPasscode);
      if (newPasscode?.length === 6) {
        setTimeout(() => {
          verifyPasscode(newPasscode);
        }, 100);
      }

      return true;
    } catch (error) {
      console.error("Error in handlePasscodeChange", error);
      return false;
    }
  };

  const verifyPasscode = async (enteredPasscode: string) => {
    try {
      const response = await apiService.post({
        endPoint:
          Configuration.BaseURL + Configuration.EndPoints.VerifyPasscode,
        payload: { username: user_data?.username, passcode: enteredPasscode },
        withCredentials: false,
      });

      if (response?.status === 200) {
        setIsPasscodeModalVisible(false);
        handleRequestAction("accept", true);
        setPasscode("");
      }
    } catch (error: any) {
      setPasscodeError(error?.response?.data?.message || "");
      setPasscode("");

      if (!error?.response?.data?.errors?.is_passcode_enabled_ind) {
        dispatch(
          updateUserDataField({
            field: "is_passcode_enabled_ind",
            value: error?.response?.data?.errors?.is_passcode_enabled_ind,
          })
        );
        handlePasscodeModalClose();

        if (user_data?.is_password_save_ind) {
          dispatch(setIsUserLoggedOut(true));
          navigation.navigate(SCREEN_NAMES.sessionScreen);
        } else {
          resetNavigationFlow();
        }
      } else {
        setTimeout(() => {
          setPasscode("");
        }, 200);
      }

      if (error?.response?.status === 401) {
        handleTokenExpiry(navigation);
      } else if (error?.response?.status !== 400) {
        Toast.show({
          description: t("Texts.Common.ErrorMessage"),
        });
      }
    }
  };

  const groupedNotifications = notifications.reduce(
    (acc: Record<string, Notifications[]>, notification: Notifications) => {
      const dateLabel = formatDateLabel(notification.created_dt);
      if (!acc[dateLabel]) {
        acc[dateLabel] = [];
      }
      acc[dateLabel].push(notification);
      return acc;
    },
    {}
  );
  const groupedRequests = Object.entries(
    pendingRequests
      ?.filter((request) => request.status === "pending")
      ?.reduce((acc, request) => {
        const dateLabel = formatDateLabel(request.created_dt);

        if (dateLabel === "Today" || dateLabel === "Yesterday") {
          if (!acc[dateLabel]) {
            acc[dateLabel] = [];
          }
          acc[dateLabel].push(request);
        } else {
          const { day, month, year } = formatEventsDateTime(request.created_dt);
          const formattedDate = `${day} ${month} ${year}`;
          if (!acc[formattedDate]) {
            acc[formattedDate] = [];
          }
          acc[formattedDate].push(request);
        }

        return acc;
      }, {} as Record<string, PendingRequest[]>)
  );

  const handleProfileRequest = async () => {
    await apiService
      .post({
        endPoint: `${Configuration.BaseURL}${Configuration.EndPoints.SendProfileRequest}`,
        withCredentials: true,
        payload: {
          sender_fk: selectedRequest?.receiver_fk?.profile_id,
          receiver_fk: selectedRequest?.sender_fk?.profile_id,
        },
      })
      .then(async (response: any) => {
        if (response?.status === 201) {
          setShowRequestSentModal(true);
          setShowApproveModal(false);
          await fetchPendingRequests();
          await fetchNotifications();
        }
      })
      .catch((error) => {
        setShowApproveModal(false);
        if (error?.response?.status == 401) {
          handleTokenExpiry(navigation);
        } else if (error?.response?.status == 400) {
          Toast.show({
            description: JSON.stringify(error?.response?.data.message),
            duration: 2000,
          });
        } else {
          Toast.show({
            description: t("Texts.Common.ErrorMessage"),
          });
        }
      });
  };
  const authenticateWithBiometrics = async () => {
    try {
      const rnBiometrics = new ReactNativeBiometrics({
        allowDeviceCredentials: true,
      });
      const { available, biometryType } =
        await rnBiometrics.isSensorAvailable();
      if (!available) {
        if (!user_data?.is_passcode_enabled_ind) {
          Alert.alert(
            "Biometric Authentication Unavailable",
            "Your device does not support biometric authentication.",
            [
              {
                text: "OK",
                onPress: () =>
                  navigation.navigate(SCREEN_NAMES.settingScreen, {
                    biometricDisabled: true,
                  }),
              },
            ]
          );
        } else {
          setIsPasscodeModalVisible(true);
          setPasscode("");
        }
      }

      // For iOS devices (FaceID or TouchID)
      if (Platform.OS === "ios") {
        if (
          biometryType === BiometryTypes.FaceID ||
          biometryType === BiometryTypes.TouchID
        ) {
          const result = await rnBiometrics.simplePrompt({
            promptMessage: "Authenticate with Face ID to proceed",
          });
          if (result?.success) {
            return true;
          } else {
            Alert.alert("Authentication Failed", "Please try again.", [
              { text: "OK" },
            ]);
          }
        }
      }
      // For Android devices (Fingerprint or Face recognition)
      else if (Platform.OS === "android") {
        if (biometryType === BiometryTypes.Biometrics) {
          const result = await rnBiometrics.simplePrompt({
            promptMessage: "Authenticate with biometrics to proceed",
          });
          if (result?.success) {
            return true;
          } else {
            Alert.alert("Authentication Failed", "Please try again.", [
              { text: "OK" },
            ]);
          }
        }
      }
    } catch (error) {
      console.error("Biometric authentication error:", error);
      Alert.alert(
        "Authentication Error",
        "An error occurred during biometric authentication. Please try again later."
      );
    }
  };
  const handlePasscodeModalClose = () => {
    setIsPasscodeModalVisible(false);
    setPasscode("");
    setPasscodeError("");
  };
  const handlePasscodeDelete = () => {
    setPasscode((prev) => prev?.slice(0, -1));
  };
  const renderPasscodeModal = () => {
    return (
      <Modal
        visible={isPasscodeModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={handlePasscodeModalClose}
      >
        <View style={styles.fullScreenModalContainer}>
          <View style={styles.fullScreenModalContent}>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={handlePasscodeModalClose}
            >
              <Ionicons name="close" size={30} color={appColor.white} />
            </TouchableOpacity>
            <Text style={styles.passcodeTitle}>
              {t("Texts.Session.Passcode")}
            </Text>
            {passcodeError && <Text style={styles.error}>{passcodeError}</Text>}
            <View style={styles.dotsContainer}>
              {Array(6)
                ?.fill("")
                ?.map((_, index) => (
                  <View
                    key={index}
                    style={[
                      styles.dot,
                      {
                        opacity: (passcode?.length || 0) > index ? 1 : 0.3,
                      },
                    ]}
                  />
                ))}
            </View>
            <NumberPad
              onKeyPress={(key) => handlePasscodeChange(key)}
              onDelete={handlePasscodeDelete}
            />
          </View>
        </View>
      </Modal>
    );
  };

  const sectionData = Object?.entries(groupedNotifications)?.map(
    ([title, data]) => ({
      title,
      data,
    })
  );
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.flex}>
        <Header
          showBackArrow
          screenName={t("Texts.Notification.Notification")}
          onPressBack={() => navigation.goBack()}
        />

        {/* Tab Buttons */}
        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={[
              styles.button,
              activeTab === "general" ? styles.activeButton : null,
            ]}
            onPress={() => setActiveTab("general")}
          >
            {activeTab === "general" ? (
              <GradientText colors={appColor.gradientBtnColors}>
                <Text style={styles.activeButtonText}>
                  {t("Texts.Notification.General")}
                </Text>
              </GradientText>
            ) : (
              <Text style={styles.buttonText}>
                {t("Texts.Notification.General")}
              </Text>
            )}
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.button,
              activeTab === "pending" ? styles.activeButton : null,
            ]}
            onPress={() => {
              setActiveTab("pending");
              fetchPendingRequests();
            }}
          >
            {pendingRequests
              ?.map((item) => !item?.is_read_ind)
              .includes(true) && (
              <LinearGradient
                colors={appColor.gradientBtnColors}
                style={styles.pendingRequestsDot}
              />
            )}

            {activeTab === "pending" ? (
              <GradientText colors={appColor.gradientBtnColors}>
                <Text style={styles.activeButtonText}>
                  {t("Texts.Notification.PendingRequests")}
                </Text>
              </GradientText>
            ) : (
              <Text style={styles.buttonText}>
                {t("Texts.Notification.PendingRequests")}
              </Text>
            )}
          </TouchableOpacity>
        </View>

        {/* Display content based on active tab */}
        <View style={styles.contentContainer}>
          {activeTab === "general" ? (
            <>
              <SectionList
                sections={sectionData}
                keyExtractor={(item: any, index) => `${item?.id || index}`}
                renderSectionHeader={({ section: { title } }) => (
                  <View style={styles.dateContainer}>
                    <View style={styles.row}>
                      <View style={styles.line} />
                      <Text style={styles.notificationDate}>{title}</Text>
                      <View style={styles.line} />
                    </View>
                  </View>
                )}
                renderItem={({ item: notification }: any) => (
                  <TouchableOpacity
                    style={[
                      styles.notificationCard,
                      {
                        backgroundColor: notification?.is_read_ind
                          ? appColor.white
                          : appColor.lightGrey,
                      },
                    ]}
                    onPress={async () => {
                      await markAsRead(notification);
                      if (notification?.group_id) {
                        navigation.navigate(SCREEN_NAMES.ChatDetail, {
                          chat_group_id: notification?.group_id,
                        });
                      } else if (notification?.type == "verification") {
                        setActiveTab("pending");
                      } else if (notification?.type_id) {
                        if (notification?.type === "profile") {
                          navigation.navigate(SCREEN_NAMES.viewProfile, {
                            ProfileID: notification?.type_id,
                          });
                        } else if (notification?.type === "account") {
                          navigation.navigate(SCREEN_NAMES.userDetails);
                        }
                      } else if (notification?.type == "event") {
                        navigation.navigate(SCREEN_NAMES.EventDetails, {
                          event_id: notification?.type_id,
                        });
                      } else if (notification?.type == "announcement") {
                        navigation.navigate(SCREEN_NAMES.AnnouncementDetails, {
                          announcement_id: notification?.type_id,
                        });
                      }
                    }}
                  >
                    <View style={styles.notificationContent}>
                      <View style={styles.notificationText}>
                        <Text style={styles.notificationTitle}>
                          {notification?.title}
                        </Text>
                        <Text style={styles.notificationBody}>
                          {notification?.content}
                        </Text>
                      </View>
                      <Text style={styles.notificationTime}>
                        {formatTimeToAMPM(notification?.created_dt ?? "") || ""}
                      </Text>
                      {!notification?.is_read_ind && (
                        <View style={styles.blueDot} />
                      )}
                    </View>
                  </TouchableOpacity>
                )}
                refreshControl={
                  <RefreshControl
                    refreshing={refreshing}
                    onRefresh={() => fetchNotifications(1, true)}
                  />
                }
                onEndReached={() => {
                  if (hasMore && !isFetchingMore) {
                    fetchNotifications(page + 1);
                  }
                }}
                onEndReachedThreshold={0.3}
                ListFooterComponent={
                  isFetchingMore ? (
                    <ActivityIndicator
                      size="small"
                      color={appColor.primary}
                      style={styles.loader}
                    />
                  ) : null
                }
                ListEmptyComponent={
                  !isLoading ? (
                    <Text style={styles.noNotification}>
                      {t("Texts.Notification.NoNotifications")}
                    </Text>
                  ) : null
                }
                showsVerticalScrollIndicator={false}
              />
            </>
          ) : (
            <ScrollView
              style={styles.scrollview}
              showsVerticalScrollIndicator={false}
              refreshControl={
                <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
              }
            >
              {groupedRequests?.length > 0 ? (
                groupedRequests?.map(([date, requests]) => (
                  <View key={date} style={styles.dateContainer}>
                    <View style={styles.pendingRequestContainer}>
                      <Text style={styles.todayLabel}>{date}</Text>
                      {requests?.map((request: any, index) => (
                        <TouchableOpacity
                          key={index}
                          style={styles.notificationItem}
                          onPress={async () => {
                            await PendingRequestMarkRead(
                              request?.verification_id
                            );
                          }}
                        >
                          {!request?.is_read_ind && (
                            <LinearGradient
                              colors={appColor.gradientBtnColors}
                              style={styles.pendingGradientDot}
                            />
                          )}
                          <Image
                            source={{ uri: request?.sender_fk?.image }}
                            style={styles.pendingUserImage}
                          />
                          <View style={styles.pendingRequestDetails}>
                            <Text style={styles.pendingUserName}>
                              {request?.sender_fk?.alias_nn}
                              <Text style={styles.pendingRequestText}>
                                {t("Texts.Notification.RequestVerification")}
                              </Text>
                              <Text style={styles.pendingUserName}>
                                {request?.receiver_fk?.alias_nn}
                              </Text>
                            </Text>
                            <Text style={styles.pendingRequestTimer}>
                              {timeAgo(request?.created_dt) || "00:00:00"}
                            </Text>
                            <View style={styles.pendingActions}>
                              <TouchableOpacity
                                onPress={() => {
                                  setSelectedRequest(request);
                                  setShowDeclineModal(true);
                                }}
                                style={styles.declineButton}
                              >
                                <Text style={styles.declineText}>
                                  {t("Texts.Notification.Decline")}
                                </Text>
                              </TouchableOpacity>
                              <TouchableOpacity
                                onPress={async () => {
                                  await PendingRequestMarkRead(
                                    request?.verification_id
                                  );
                                  setSelectedRequest(request);
                                  setShowAcceptModal(true);
                                }}
                              >
                                <LinearGradient
                                  colors={appColor.gradientBtnColors}
                                  style={styles.acceptButton}
                                >
                                  <Text style={styles.acceptText}>
                                    {t("Texts.Notification.Accept")}
                                  </Text>
                                </LinearGradient>
                              </TouchableOpacity>
                            </View>
                          </View>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </View>
                ))
              ) : (
                <Text style={styles.noNotification}>
                  {t("Texts.Notification.NoPendingRequests")}
                </Text>
              )}
            </ScrollView>
          )}
        </View>
        <View style={styles.fixedBottomContainer}>
          <Button
            text={
              <View style={styles.row}>
                <TickDouble />
                <Text style={styles.removeText}>
                  {t("Texts.Notification.MarkAllRead")}
                </Text>
              </View>
            }
            onPress={markAllAsRead}
            style={styles.markAllReadButton}
            disabled={isActionDisabled}
          />
        </View>
      </View>
      <Modal
        transparent={true}
        visible={showDeclineModal}
        animationType="slide"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Exclamation />
            <Text style={styles.modalTitle}>
              {t("Texts.Notification.DeclineWarn")}
            </Text>
            <Text style={styles.modalText}>
              <Text style={styles.modalText}>
                {t("Texts.Notification.DeclineMessageRequest")}
                <Text style={styles.boldText}>
                  {selectedRequest?.sender_fk?.alias_nn}
                </Text>
                {t("Texts.Notification.DeclineMessageRequestWarn")}
              </Text>
            </Text>
            <TouchableOpacity
              style={styles.RemoveButton}
              onPress={async () => {
                await PendingRequestMarkRead(selectedRequest?.verification_id);
                await handleRequestAction("decline");
              }}
            >
              <Text style={styles.removeText}>
                {t("Texts.Notification.DeclineRequest")}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => {
                setShowDeclineModal(false);
              }}
            >
              <Text style={styles.cancelText}>
                {t("Texts.Settings.Cancel")}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
      <Modal
        transparent={true}
        visible={showAcceptModal}
        animationType="slide"
        onRequestClose={() => setShowAcceptModal(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>
              {t("Texts.Notification.ConfirmIdentity")}
            </Text>

            <View style={styles.identityContainer}>
              <View style={styles.identityBox}>
                <View style={styles.imageWrapper}>
                  <UserIcon width={50} height={50} style={styles.userIcon} />
                  {selectedRequest?.sender_fk?.image ? (
                    <FastImage
                      source={{ uri: selectedRequest?.sender_fk?.image }}
                      style={[styles.identityImage]}
                      resizeMode={FastImage.resizeMode.cover}
                      onLoad={() => setSenderImageLoaded(true)}
                      onError={() => setSenderImageLoaded(false)}
                    />
                  ) : null}
                </View>

                <Text
                  style={styles.identityName}
                  numberOfLines={2}
                  ellipsizeMode="tail"
                >
                  {selectedRequest?.sender_fk?.alias_nn}
                </Text>
              </View>

              <RightArrrow style={styles.rightIcon} />
              <View style={styles.identityBox}>
                <View style={styles.imageWrapper}>
                  <UserIcon width={50} height={50} style={styles.userIcon} />
                  {selectedRequest?.receiver_fk?.image ? (
                    <FastImage
                      source={{ uri: selectedRequest?.receiver_fk?.image }}
                      style={[styles.identityImage]}
                      resizeMode={FastImage.resizeMode.cover}
                      onLoad={() => setReceiverImageLoaded(true)}
                      onError={() => setReceiverImageLoaded(false)}
                    />
                  ) : null}
                </View>
                <Text
                  style={styles.identityName}
                  numberOfLines={2}
                  ellipsizeMode="tail"
                >
                  {selectedRequest?.receiver_fk?.alias_nn}
                </Text>
              </View>
            </View>

            <Text style={styles.modalText}>
              <Text style={styles.modalText}>
                {t("Texts.Notification.ConfirmIdentityLabel")}
                <Text style={styles.boldText}>
                  {selectedRequest?.sender_fk?.alias_nn}
                  <Text style={styles.modalText}>
                    {"\t"}
                    {t("Texts.Notification.To")}
                  </Text>
                  {"\t"}
                  {selectedRequest?.receiver_fk?.alias_nn}
                </Text>
              </Text>
            </Text>
            <Text style={styles.modalText}>
              {Platform.OS == "ios"
                ? t("Texts.Notification.ProceedWithIdentityIOS")
                : t("Texts.Notification.ProceedWithIdentity")}
            </Text>

            <Button
              text={t("Texts.Notification.ProceedToVerify")}
              onPress={async () => {
                await handleRequestAction("accept");
              }}
            />
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => setShowAcceptModal(false)}
            >
              <Text style={styles.cancelText}>
                {t("Texts.Settings.Cancel")}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
      <Modal
        visible={showApproveModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowApproveModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalApproveContainer}>
            <TouchableOpacity
              style={styles.closeIcon}
              onPress={async () => {
                setShowApproveModal(false);
                await fetchPendingRequests();
                await fetchNotifications();
              }}
            >
              <Cross1 />
            </TouchableOpacity>
            <Shield style={styles.logo} />
            <Text style={styles.title}>
              {t("Texts.Notification.VerificationApproved")}
            </Text>
            <Text style={styles.subTitle}>
              {t("Texts.Notification.VerificationApprovedDescription")}
              <Text style={styles.usernameBold}>
                {"\t"}
                {selectedRequest?.sender_fk?.alias_nn}
                {"\t"}
              </Text>
              {t("Texts.Notification.ViewProfile")}
              {!selectedRequest?.is_reverse &&
                t("Texts.Notification.SendRequest")}
            </Text>

            {!selectedRequest?.is_reverse && (
              <View style={styles.row}>
                <TouchableOpacity
                  style={styles.cancel}
                  onPress={async () => {
                    setShowApproveModal(false);
                    await fetchPendingRequests();
                    await fetchNotifications();
                  }}
                >
                  <Text style={styles.cancelBack}>
                    {t("Texts.Home.Cancel")}
                  </Text>
                </TouchableOpacity>
                <Button
                  text={t("Texts.Notification.YesSend")}
                  onPress={async () => {
                    handleProfileRequest();
                  }}
                  style={styles.YesSendButton}
                />
              </View>
            )}
          </View>
        </View>
      </Modal>
      <Modal
        visible={showRequestSentModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowRequestSentModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalApproveContainer}>
            <TouchableOpacity
              style={styles.closeIcon}
              onPress={async () => {
                setShowRequestSentModal(false);
              }}
            >
              <Cross1 />
            </TouchableOpacity>
            <VerifiedTick style={styles.logo} />
            <Text style={styles.title}>
              {t("Texts.Notification.RequestSent")}
            </Text>
            <Text style={styles.subTitle}>
              {t("Texts.Notification.RequestSentSuccess")}
            </Text>
          </View>
        </View>
      </Modal>
      {renderPasscodeModal()}
    </SafeAreaView>
  );
};

export default Notification;
