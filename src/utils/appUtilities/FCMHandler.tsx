import { useEffect, useState } from "react";
import messaging, {
  FirebaseMessagingTypes,
} from "@react-native-firebase/messaging";
import notifee, { AndroidImportance, EventType } from "@notifee/react-native";
import { Toast } from "native-base";

import navigationService from "../../navigation/navigationService";
import { apiService } from "../../api/apiservice";
import { Config } from "../../api/config";
import { handleTokenExpiry } from "../functions";
import { t } from "i18next";
import { SCREEN_NAMES } from "../../constants";

const FCMHandler: React.FC = () => {
  const [notifications, setNotifications] = useState<any>();

  const markAsRead = async (notification: any) => {
    if (notification?.notification_id) {
      try {
        const response = await apiService.post({
          endPoint: `${Config.BaseURL}${Config.EndPoints.NotificationRead}${notification?.notification_id}/`,
          withCredentials: true,
          payload: {},
        });

        if (response?.status === 200) {
        }
      } catch (error: any) {
        if (error?.response?.status === 401) {
          handleTokenExpiry(navigationService);
        } else if (error?.response?.status === 400) {
          Toast.show({
            description: JSON.stringify(error?.response?.data?.message),
          });
        } else {
          Toast.show({
            description: t("Texts.Common.ErrorMessage"),
          });
        }
      }
    }
  };
  const PendingRequestMarkRead = async (Verfication_id: any) => {
    await apiService
      .post({
        endPoint: `${Config.BaseURL}${Config.EndPoints.ReadPendingRequest}${Verfication_id}/`,
        withCredentials: true,
        payload: {},
      })
      .then(async (response) => {
        if (response?.status === 200) {
        }
      })
      .catch((error) => {
        if (error?.response?.status === 401) {
          handleTokenExpiry(navigationService);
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
  useEffect(() => {
    const createChannel = async () => {
      await notifee.createChannel({
        id: "default1",
        name: "Default Channel 1",
        sound: "default",
        importance: AndroidImportance.HIGH,
      });
    };

    createChannel();

    const handleNotificationOpenedApp = messaging().onNotificationOpenedApp(
      async (remoteMessage: FirebaseMessagingTypes.RemoteMessage | null) => {
        const notification = remoteMessage?.data;
        if (notification?.notification_id) {
          await markAsRead(notification);
        } else if (notification?.verification_id) {
          await PendingRequestMarkRead(notification?.verification_id);
        }
        await navigateBasedOnNotification(notification);
      }
    );

    // Handle notification when the app is in the foreground
    const handleForegroundNotification = messaging().onMessage(
      async (remoteMessage) => {
        const notification = remoteMessage?.data;
        const notificationContent = remoteMessage?.notification;
        setNotifications(remoteMessage?.data);
        if (notification) {
          const foregroundNotication = async (notification: any) => {
            if (notification?.group_id) {
              await notifee.displayNotification({
                id: String(notification?.group_id),
                title: String(notificationContent?.title),
                body: String(notificationContent?.body),
                android: {
                  channelId: "default1",
                  smallIcon: "app_icon_foreground",
                  showTimestamp: true,
                },
              });
            } else if (notification?.profile_id) {
              if (notification?.type === "profile") {
                await notifee.displayNotification({
                  id: String(notification?.profile_id),
                  title: String(notificationContent?.title),
                  body: String(notificationContent?.body),
                  android: {
                    channelId: "default1",
                    smallIcon: "app_icon_foreground",
                    showTimestamp: true,
                    groupId: notification?.type,
                    groupSummary: true,
                  },
                });
              } else if (notification?.type === "account") {
                await notifee.displayNotification({
                  id: String(notification?.profile_id),
                  title: String(notificationContent?.title),
                  body: String(notificationContent?.body),
                  android: {
                    channelId: "default1",
                    smallIcon: "app_icon_foreground",
                    showTimestamp: true,
                    groupId: notification?.type,
                    groupSummary: true,
                  },
                });
              } else {
                await notifee.displayNotification({
                  id: String(notification?.profile_id),
                  title: String(notificationContent?.title),
                  body: String(notificationContent?.body),
                  android: {
                    channelId: "default1",
                    smallIcon: "app_icon_foreground",
                    showTimestamp: true,
                  },
                });
              }
            } else if (notification?.type == "verification") {
              await notifee.displayNotification({
                id: String(notification?.verification_id),
                title: String(notificationContent?.title),
                body: String(notificationContent?.body),
                android: {
                  channelId: "default1",
                  smallIcon: "app_icon_foreground",
                  showTimestamp: true,
                  groupId: notification?.type,
                  groupSummary: true,
                },
              });
            } else if (notification?.event_id) {
              await notifee.displayNotification({
                id: String(notification?.event_id),
                title: String(notificationContent?.title),
                body: String(notificationContent?.body),
                android: {
                  channelId: "default1",
                  smallIcon: "app_icon_foreground",
                  showTimestamp: true,
                },
              });
            } else if (notification?.announcement_id) {
              await notifee.displayNotification({
                id: String(notification?.announcement_id),
                title: String(notificationContent?.title),
                body: String(notificationContent?.body),
                android: {
                  channelId: "default1",
                  smallIcon: "app_icon_foreground",
                  showTimestamp: true,
                },
              });
            }
          };
          await foregroundNotication(notification);
        }
      }
    );
    const handleForegroundEvent = notifee.onForegroundEvent(
      async ({ type, detail }: any) => {
        switch (type) {
          case EventType.PRESS:
            await markAsRead(notifications);
            if (notifications?.group_id) {
              navigationService.navigate(SCREEN_NAMES.ChatDetail, {
                chat_group_id: notifications?.group_id,
              });
            } else if (notifications?.verification_id) {
              await PendingRequestMarkRead(notifications?.verification_id);
              navigationService.navigate(SCREEN_NAMES.Notification, {
                comingFrom: "notification",
              });
            } else if (notifications?.profile_id) {
              if (notifications?.type === "profile") {
                navigationService.navigate(SCREEN_NAMES.viewProfile, {
                  ProfileID: notifications?.profile_id,
                });
              } else if (notifications?.type === "account") {
                navigationService.navigate(SCREEN_NAMES.userDetails);
              } else {
                navigationService.navigate(SCREEN_NAMES.Notification);
              }
            } else if (notifications?.event_id) {
              navigationService.navigate(SCREEN_NAMES.EventDetails, {
                event_id: notifications?.event_id,
              });
            } else if (notifications?.announcement_id) {
              navigationService.navigate(SCREEN_NAMES.AnnouncementDetails, {
                announcement_id: notifications?.announcement_id,
              });
            }
            break;
          default:
            break;
        }
      }
    );
    // Handle initial notification (when the app is opened from a notification)
    messaging()
      .getInitialNotification()
      .then(async (remoteMessage) => {
        const notification = remoteMessage?.data;
        if (notification?.notification_id) {
          await markAsRead(notification);
        } else if (notification?.verification_id) {
          await PendingRequestMarkRead(notification?.verification_id);
        }
        navigateBasedOnNotification(notification);
      });
    return () => {
      handleNotificationOpenedApp();
      handleForegroundNotification();
      handleForegroundEvent();
    };
  }, [notifications]);

  const navigateBasedOnNotification = async (notification: any) => {
    if (notification?.group_id) {
      navigationService.navigate(SCREEN_NAMES.ChatDetail, {
        chat_group_id: notification?.group_id,
      });
    } else if (notification?.type == "verification") {
      navigationService.navigate(SCREEN_NAMES.Notification, {
        comingFrom: "notification",
      });
    } else if (notification?.profile_id) {
      if (notification?.type === "profile") {
        navigationService.navigate(SCREEN_NAMES.viewProfile, {
          ProfileID: notification?.profile_id,
        });
      } else if (notification?.type === "account") {
        navigationService.navigate(SCREEN_NAMES.userDetails);
      } else {
        navigationService.navigate(SCREEN_NAMES.Notification);
      }
    } else if (notification?.event_id) {
      navigationService.navigate(SCREEN_NAMES.EventDetails, {
        event_id: notification?.event_id,
      });
    } else if (notification?.announcement_id) {
      navigationService.navigate(SCREEN_NAMES.AnnouncementDetails),
        {
          announcement_id: notification?.announcement_id,
        };
    }
  };

  return null;
};

export default FCMHandler;
