import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  ScrollView,
  BackHandler,
  TouchableOpacity,
} from "react-native";
import Header from "../../components/header";
import { DoubleTick, BlueTick, ProfilePic } from "../../assets/svg";
import { styles } from "./styles";
import { apiService } from "../../api/apiservice";
import { Config as Configuration } from "../../api/config";
import { Toast } from "native-base";
import { appColor } from "../../constants/colors";
import Icon from "react-native-vector-icons/FontAwesome";
import { Loader } from "../../components";
import Clipboard from "@react-native-clipboard/clipboard";
import { ReadMembers } from "./IMessageInfoInterface";
import { handleTokenExpiry } from "../../utils/functions";
import FastImage from "react-native-fast-image";
import { useTranslation } from "react-i18next";

const MessageInfo = ({ navigation, route }: any) => {
  const { t } = useTranslation();
  const { message_id, content, time } = route.params;
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [readByData, setReadByData] = useState<ReadMembers[]>([]);
  const [dropdownVisible, setDropdownVisible] = useState<boolean>(false);
  const [unreadMembers, setUnReadMembers] = useState<number>(0);

  useEffect(() => {
    const backAction = () => {
      navigation.goBack();
      return true;
    };
    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      backAction
    );
    return () => backHandler.remove();
  }, []);

  useEffect(() => {
    MessageInfoDetails();
  }, []);

  const MessageInfoDetails = async () => {
    setIsLoading(true);
    await apiService
      .get({
        endPoint: `${Configuration.BaseURL}${Configuration.EndPoints.messageInfo}${message_id}/`,
        withCredentials: true,
      })
      .then((response: any) => {
        setIsLoading(false);
        if (response?.status === 200) {
          const readBy = response?.data?.data?.read_by || [];
          const formattedData = readBy.map((item: any) => ({
            profile_id: item?.profile_fk?.id.toString(),
            name_nn: item?.profile_fk.name,
            image: item?.profile_fk.image,
            time: item?.read_at,
          }));
          setReadByData(formattedData);
          setUnReadMembers(response?.data?.data?.unread_members);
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

  const handleDeleteMessage = async () => {
    setDropdownVisible(false);
    await apiService
      .delete({
        endPoint: `${Configuration.BaseURL}${Configuration.EndPoints.messagesDelete}${message_id}/`,
        withCredentials: true,
        payload: {},
      })
      .then((response: any) => {
        setIsLoading(false);
        if (response?.status === 200) {
          navigation.goBack();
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

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();

    const isToday = date.toDateString() === now.toDateString();
    const isYesterday =
      date.getDate() === now.getDate() - 1 &&
      date.getMonth() === now.getMonth() &&
      date.getFullYear() === now.getFullYear();

    if (isToday) {
      return `Today, ${date.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      })}`;
    } else if (isYesterday) {
      return `Yesterday, ${date.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      })}`;
    } else {
      return (
        date.toLocaleDateString() +
        ", " +
        date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
      );
    }
  };

  const deliveredToData = [
    {
      id: "1",
      name: "John Doe",
      time: "Today, 2:58 pm",
      avatar:
        "https://antro-dev-backend.s3.ap-south-1.amazonaws.com/media/public/splash.png",
    },
  ];

  const handleOptionsPress = () => {
    setDropdownVisible(!dropdownVisible);
  };

  const copyMessageToClipboard = async () => {
    await Clipboard.setString(content);
  };

  const renderUser = ({ item }: { item: ReadMembers }) => (
    <View>
      <View style={styles.userItem}>
        {item?.image ? (
          <FastImage
            source={{ uri: item.image }}
            style={styles.avatar}
            resizeMode={FastImage.resizeMode.cover}
          />
        ) : (
          <ProfilePic style={styles.avatar} />
        )}
        <View style={styles.userInfo}>
          <Text style={styles.userName}>{item?.name_nn}</Text>
          <Text style={styles.timeStamp}>{formatTime(item?.time)}</Text>
        </View>
      </View>

      <View style={styles.divider} />
    </View>
  );

  return (
    <ScrollView style={styles.container}>
      <Header
        showBackArrow
        onPressBack={() => navigation.goBack()}
        screenName="Message Info"
        titleStyle={styles.titleStyle}
        headerRightContent={
          <TouchableOpacity
            onPress={handleOptionsPress}
            style={styles.optionsButton}
          >
            <Icon name="ellipsis-v" size={24} color={appColor.black} />
          </TouchableOpacity>
        }
      />

      <View style={styles.messageContainer}>
        <Text style={styles.messageText}>{content}</Text>
        <Text style={styles.timestamp}>{time}</Text>
      </View>

      <View style={styles.whiteContainer}>
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Read by</Text>
            <BlueTick />
          </View>
          <View style={styles.underline} />
          <FlatList
            data={readByData}
            renderItem={renderUser}
            keyExtractor={(item) => item.profile_id}
            ListFooterComponent={
              unreadMembers > 0 ? (
                <Text style={styles.footerText}>{unreadMembers} remaining</Text>
              ) : null
            }
          />
        </View>
      </View>
      {dropdownVisible && (
        <View style={styles.dropdown}>
          <TouchableOpacity
            onPress={copyMessageToClipboard}
            style={styles.dropdownItem}
          >
            <Text style={styles.dropdownText}>Copy</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleDeleteMessage}
            style={styles.dropdownItem}
          >
            <Text style={styles.dropdownText}>Delete</Text>
          </TouchableOpacity>
        </View>
      )}

      <View style={styles.marginAfterSection} />
      <View style={styles.whiteContainer}>
        {/* Delivered To Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Delivered to</Text>
            <DoubleTick />
          </View>
          <View style={styles.underline} />
          {/* <FlatList
            data={deliveredToData}
            renderItem={renderUser}
            keyExtractor={(item) => item?.id}
          /> */}
        </View>
      </View>
      <Loader visible={isLoading} />
    </ScrollView>
  );
};

export default MessageInfo;
