import React, { useCallback, useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  SafeAreaView,
  BackHandler,
  RefreshControl,
  Image,
} from "react-native";
import { useDispatch, useSelector } from "react-redux";
import FastImage from "react-native-fast-image";
import { useFocusEffect } from "@react-navigation/native";
import { SceneMap, TabBar, TabView } from "react-native-tab-view";
import { useTranslation } from "react-i18next";
import SkeletonPlaceholder from "react-native-skeleton-placeholder";
import { Toast } from "native-base";

//local imports
import FooterNavbar from "../../components/footer-navbar";
import {
  Calendar,
  EventsIcon,
  GroupIcon,
  ProfilePic,
  SearchIcon,
} from "../../assets/svg";
import { styles } from "./styles";
import {
  AnnouncementItem,
  EventItem,
  MessageItem,
  FormattedDate,
} from "./IMessagesInterface";
import { apiService } from "../../api/apiservice";
import { Config, Config as Configuration } from "../../api/config";
import { SCREEN_NAMES } from "../../constants";
import { appColor } from "../../constants/colors";
import {
  formatEventsDateTime,
  formatTimeToAMPM,
  handleTokenExpiry,
} from "../../utils/functions";
import { setActiveBottomTabIndex } from "../../redux/reducers/login";
import { tabItems } from "../../constants/constants";
import { selectPermissions } from "../../redux/reducers/permissions";

const MessageScreen = ({ navigation }: any) => {
  const dispatch = useDispatch();
  const { t } = useTranslation();
  const getTabItems = tabItems(t);
  const { selectedLanguage } = useSelector(selectPermissions);
  const { access } = useSelector((state: any) => state.login);

  // States
  const [chats, setChats] = useState([]);
  const [pageAnnouncements, setPageAnnouncements] = useState(1);
  const [hasNextPageAnnouncements, setHasNextPageAnnouncements] =
    useState(false);
  const [pageEvents, setPageEvents] = useState(1);
  const [hasNextPageEvents, setHasNextPageEvents] = useState(false);
  const [selectedTab, setSelectedTab] = useState(0);
  const [announcements, setAnnouncements] = useState([]);
  const [events, setEvents] = useState([]);
  const [socketMessage, setSocketMessage] = useState("Connecting...");
  const [connected, setConnected] = useState(false);
  const [isRefreshingEvents, setIsRefreshingEvents] = useState(false);
  const [isRefreshingAnnouncements, setIsRefreshingAnnouncements] =
    useState(false);
  const [text, setText] = useState("");
  const [isChatsLoading, setIsChatsLoading] = useState(false);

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

  const getChats = useCallback(async () => {
    setIsChatsLoading(true);
    try {
      const response = await apiService.get({
        endPoint: `${Configuration.BaseURL}${Configuration.EndPoints.ChatsList}`,
        withCredentials: true,
      });

      if (response?.status === 200) {
        setIsChatsLoading(false);
        setChats(response?.data?.results);
      }
    } catch (error) {
      setIsChatsLoading(false);
      handleError(error);
    }
  }, []);

  const getEvents = useCallback(async () => {
    try {
      const response = await apiService.get({
        endPoint: `${Configuration.BaseURL}${Configuration.EndPoints.EventsList}?page=${pageEvents}`,
        withCredentials: true,
      });
      setIsRefreshingEvents(false);

      if (response?.status === 200) {
        setHasNextPageEvents(!!response?.data?.next);
        setEvents((prevEvents: EventItem[]) => [
          ...prevEvents,
          ...(response?.data?.results || []),
        ]);
      }
    } catch (error) {
      setIsRefreshingEvents(false);

      handleError(error);
    }
  }, [pageEvents]);

  const getAnnouncements = useCallback(async () => {
    try {
      const response = await apiService.get({
        endPoint: `${Configuration.BaseURL}${Configuration.EndPoints.AnouncementsList}?page=${pageAnnouncements}`,
        withCredentials: true,
      });
      setIsRefreshingAnnouncements(false);

      if (response?.status === 200) {
        setHasNextPageAnnouncements(!!response?.data?.next);
        setAnnouncements((prevAnnouncements: AnnouncementItem[]) => [
          ...prevAnnouncements,
          ...(response?.data?.results || []),
        ]);
      }
    } catch (error) {
      setIsRefreshingAnnouncements(false);

      handleError(error);
    }
  }, [pageAnnouncements]);

  const handleError = useCallback(
    (error: any) => {
      if (error?.response?.status === 401) {
        handleTokenExpiry(navigation);
      } else {
        Toast.show({
          description:
            error?.response?.data?.message || t("Texts.Common.ErrorMessage"),
        });
      }
    },
    [navigation]
  );

  const fetchMoreAnnouncements = useCallback(() => {
    if (hasNextPageAnnouncements) {
      setPageAnnouncements((prevPage) => prevPage + 1);
    }
  }, [hasNextPageAnnouncements]);

  const fetchMoreEvents = useCallback(() => {
    if (hasNextPageEvents) {
      setPageEvents((prevPage) => prevPage + 1);
    }
  }, [hasNextPageEvents]);

  const handleChatPress = useCallback(
    (chatGroupId: string) => {
      navigation.navigate(SCREEN_NAMES.ChatDetail, {
        chat_group_id: chatGroupId,
      });
    },
    [navigation]
  );

  // WebSocket Connection
  useEffect(() => {
    const ws = new WebSocket(
      `${Config.BaseWsURL}ws/chats_notifications/?token=${access}`
    );

    ws.onopen = () => {
      setSocketMessage("Connected to WebSocket Server!");
      setConnected(true);
    };

    ws.onmessage = () => {
      getChats();
    };

    ws.onerror = (e) => {
      setSocketMessage("WebSocket error occurred.");
      setConnected(false);
      console.error("WebSocket Error: ", e.message);
    };

    ws.onclose = (e) => {
      setSocketMessage("Connection closed.");
      setConnected(false);
      console.log("Connection closed: ", e.code, e.reason);
    };
    return () => {
      ws.close();
    };
  }, [getChats]);

  // Event Handlers
  useFocusEffect(
    useCallback(() => {
      getChats();
    }, [getChats])
  );

  useEffect(() => {
    getEvents();
  }, [pageEvents, getEvents]);

  useEffect(() => {
    getAnnouncements();
  }, [pageAnnouncements, getAnnouncements]);

  const emptyComponent = (type: string) => {
    const getEmptyStateContent = () => {
      switch (type) {
        case "Announcement":
          return {
            image: require("../../assets/images/empty_announcement.png"),
            text: t("Texts.chats.NoAnnouncements"),
          };
        case "Events":
          return {
            image: require("../../assets/images/empty_event.png"),
            text: t("Texts.chats.NoEvents"),
          };
        case "Chats":
          if (!isChatsLoading)
            return {
              image: require("../../assets/images/empty_chat.png"),
              text: t("Texts.chats.NoChats"),
            };
        default:
          return {
            image: require("../../assets/images/empty_chat.png"),
            text: t("Texts.chats.NoChats"),
          };
      }
    };

    const { image, text } = getEmptyStateContent();

    return (
      <View style={styles.emptyView}>
        <Image source={image} style={styles.emptyImage} resizeMode="contain" />
        <Text style={styles.emptyLabel}>{text}</Text>
      </View>
    );
  };

  const renderMessageItem = useCallback(
    ({ item }: { item: MessageItem }) => {
      const messageContent = item?.last_message?.attachments?.length
        ? item?.last_message?.attachments[0]?.file.split("/").pop()
        : item?.last_message?.content_nn || "No messages yet";

      const handlePress = () => handleChatPress(item.chat_group_id);
      return (
        <TouchableOpacity
          onPress={handlePress}
          style={styles.messageItemContainer}
        >
          {item?.image ? (
            <FastImage
              source={{ uri: item?.image }}
              style={styles.profileImage}
            />
          ) : (
            <GroupIcon style={styles.profileImage} />
          )}

          <View style={styles.messageContent}>
            <View style={styles.messageHeader}>
              <Text
                numberOfLines={1}
                ellipsizeMode="tail"
                style={styles.nameText}
              >
                {item.name_nn}
              </Text>
              <Text style={styles.timeText}>
                {formatTimeToAMPM(item?.last_message?.timestamp ?? "") || ""}
              </Text>
            </View>
            <View style={styles.messageRow}>
              <Text
                style={styles.messageText}
                numberOfLines={1}
                ellipsizeMode="tail"
              >
                {messageContent}
                {/* {item?.last_message?.content_nn || "No messages yet"} */}
              </Text>
              {item.unread_count ? (
                <View style={styles.unreadBadge}>
                  <Text style={styles.unreadText}>{item.unread_count}</Text>
                </View>
              ) : null}
            </View>
          </View>
        </TouchableOpacity>
      );
    },
    [handleChatPress]
  );

  const renderEventItem = useCallback(
    ({ item }: { item: EventItem }) => {
      const formattedDate: FormattedDate | null = formatEventsDateTime(
        item?.start_datetime ?? ""
      );

      const handlePress = () =>
        navigation.navigate(SCREEN_NAMES.EventDetails, {
          event_id: item.event_id,
        });

      return (
        <TouchableOpacity
          onPress={handlePress}
          style={styles.eventCardContainer}
        >
          {item?.banner ? (
            <FastImage
              source={{ uri: item?.banner }}
              style={styles.eventImage}
              resizeMode={FastImage.resizeMode.cover}
            />
          ) : (
            <View style={styles.eventImage}>
              <EventsIcon />
            </View>
          )}

          <View style={styles.eventContentContainer}>
            <View style={styles.dateContainer}>
              <Text style={styles.dateText}>{formattedDate?.day}</Text>
              <Text style={styles.monthText}>{formattedDate?.month}</Text>
            </View>
          </View>
          <View style={styles.eventDetails}>
            <Text style={styles.eventTitle}>{item?.title}</Text>
            <Text style={styles.eventDetailsText}>{item?.description_nn}</Text>
            <View style={styles.timeContainer}>
              <Calendar style={styles.clockIcon} width={16} height={16} />
              <Text style={styles.eventTime}>
                {item?.start_datetime
                  ? item?.end_datetime
                    ? `${formatTimeToAMPM(
                        item.start_datetime
                      )} - ${formatTimeToAMPM(item.end_datetime)}`
                    : `Starts at ${formatTimeToAMPM(item.start_datetime)}`
                  : ""}
              </Text>
            </View>
          </View>
        </TouchableOpacity>
      );
    },
    [navigation]
  );

  const renderAnnouncementItem = useCallback(
    ({ item }: { item: AnnouncementItem }) => {
      const formattedDate: FormattedDate | null = formatEventsDateTime(
        item?.updated_dt ?? ""
      );

      const handlePress = () =>
        navigation.navigate(SCREEN_NAMES.AnnouncementDetails, {
          announcement_id: item?.id,
        });

      return (
        <TouchableOpacity
          onPress={handlePress}
          style={styles.announcementContent}
        >
          <Text style={styles.announcementTime}>
            {`${formattedDate?.month} ${formattedDate?.day}, ${formattedDate?.year} `}
            {formatTimeToAMPM(item?.updated_dt ?? "") || ""}
          </Text>
          <Text style={styles.announcementTitle}>{item?.title}</Text>
          <Text style={styles.announcementDescription}>{item?.content}</Text>
          <View style={styles.authorInfo}>
            {item?.sender_details?.image ? (
              <FastImage
                source={{ uri: item?.sender_details?.image }}
                style={styles.profileImage}
              />
            ) : (
              <ProfilePic style={styles.profileImage} />
            )}
            <Text style={styles.authorName}>
              {item?.sender_details?.name_nn}
            </Text>
          </View>
          <View style={styles.line} />
        </TouchableOpacity>
      );
    },
    [navigation]
  );
  const refreshEvents = useCallback(() => {
    setIsRefreshingEvents(true);
    setPageEvents(1);
    setEvents([]);
    getEvents();
  }, []);

  const refreshAnnouncements = useCallback(() => {
    setIsRefreshingAnnouncements(true);
    setPageAnnouncements(1);
    setAnnouncements([]);
    getAnnouncements();
  }, []);

  const renderChats = () => {
    return isChatsLoading ? (
      <SkeletonPlaceholder
        backgroundColor={appColor.smoke_white}
        highlightColor={appColor.skeletonGray}
      >
        <View style={styles.skeletonContainer}>
          {[...Array(7)].map((_, index) => (
            <View key={index} style={styles.profilesList}>
              <View style={styles.cardProfileImageSkeleton} />
              <View style={styles.subContainer}>
                <View style={styles.skeletonText} />
                <View style={styles.skeletonSubText} />
              </View>
            </View>
          ))}
        </View>
      </SkeletonPlaceholder>
    ) : (
      <FlatList
        data={chats}
        renderItem={renderMessageItem}
        keyExtractor={(item) => item?.chat_group_id}
        style={styles.messageList}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={() => emptyComponent("Chats")}
      />
    );
  };

  const renderEvents = () => (
    <FlatList
      data={events}
      renderItem={renderEventItem}
      keyExtractor={(item) => item.id}
      style={styles.messageList}
      showsVerticalScrollIndicator={false}
      onEndReached={fetchMoreEvents}
      onEndReachedThreshold={0.9}
      ListEmptyComponent={() => emptyComponent("Events")}
      refreshControl={
        <RefreshControl
          refreshing={isRefreshingEvents}
          onRefresh={refreshEvents}
        />
      }
    />
  );
  const renderAnnouncements = () => (
    <FlatList
      data={announcements}
      renderItem={renderAnnouncementItem}
      keyExtractor={(item) => item.id}
      style={styles.messageList}
      showsVerticalScrollIndicator={false}
      onEndReached={fetchMoreAnnouncements}
      onEndReachedThreshold={0.5}
      ListEmptyComponent={() => emptyComponent("Announcement")}
      refreshControl={
        <RefreshControl
          refreshing={isRefreshingAnnouncements}
          onRefresh={refreshAnnouncements}
        />
      }
    />
  );
  const renderScene = SceneMap({
    Chats: renderChats,
    Events: renderEvents,
    Announcements: renderAnnouncements,
  });
  const renderTabBar = (props: any) => (
    <TabBar
      {...props}
      activeColor={appColor.primary}
      inactiveColor={appColor.greyText}
      style={styles.tabBar}
      labelStyle={styles.selectedTabText}
      indicatorStyle={styles.selectedTab}
    />
  );
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.subContainer}>
        <Text style={styles.header}>{t("Texts.Home.Connect")}</Text>
        <TextInput
          style={[
            styles.searchInput,
            text?.length === 0 && styles.inputWithIcon,
          ]}
          placeholder={t("Texts.chats.Search")}
          placeholderTextColor={appColor.grey}
          textAlign={selectedLanguage == "ar" ? "right" : "left"}
          onChangeText={(text) => setText(text)}
        />
        {text?.length === 0 && (
          <SearchIcon width={20} height={20} style={styles.searchIcon} />
        )}
        <TabView
          navigationState={{
            index: selectedTab,
            routes: getTabItems,
          }}
          renderScene={renderScene}
          onIndexChange={(index) => setSelectedTab(index)}
          swipeEnabled={true}
          renderTabBar={renderTabBar}
        />
      </View>
      <FooterNavbar />
    </SafeAreaView>
  );
};

export default MessageScreen;
