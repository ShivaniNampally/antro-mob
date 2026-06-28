import React, { useEffect, useState } from "react";
import { View, Text, Image, ScrollView, BackHandler } from "react-native";
import Header from "../../components/header";
import {
  AnnouncementItem,
  FormattedDate,
} from "../messages/IMessagesInterface";
import {
  formatEventsDateTime,
  formatTimeToAMPM,
  handleTokenExpiry,
} from "../../utils/functions";
import FooterNavbar from "../../components/footer-navbar";
import { styles } from "./styles";
import { apiService } from "../../api/apiservice";
import { Config as Configuration } from "../../api/config";
import { Toast } from "native-base";
import { Loader } from "../../components";
import { Calendar, ProfilePic } from "../../assets/svg";
import FastImage from "react-native-fast-image";
import { useTranslation } from "react-i18next";

const AnnouncementDetails = ({ navigation, route }: any) => {
  const { t } = useTranslation();
  const { announcement_id } = route?.params;
  const [isLoading, setIsLoading] = useState(false);
  const [announcementDetails, setAnnouncementDetails] =
    useState<AnnouncementItem | null>(null);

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
    getAnnouncementDetails();
  }, []);

  const getAnnouncementDetails = async () => {
    setIsLoading(true);
    await apiService
      .get({
        endPoint: `${Configuration.BaseURL}${Configuration.EndPoints.AnouncementsDetails}${announcement_id}/`,
        withCredentials: true,
      })
      .then((response: any) => {
        setIsLoading(false);
        if (response?.status == 200) {
          setAnnouncementDetails(response?.data?.data?.data);
        }
      })
      .catch((error: any) => {
        setIsLoading(false);
        if (error?.response?.status == 401) {
          handleTokenExpiry(navigation);
        } else if (error?.response?.status == 400) {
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
  const formattedDate: FormattedDate | null = formatEventsDateTime(
    announcementDetails?.updated_dt ?? ""
  );
  const hasValidDate =
    formattedDate &&
    formattedDate?.day &&
    formattedDate?.month &&
    formattedDate?.year;

  return (
    <View style={styles.container}>
      <Header
        showBackArrow
        onPressBack={() => navigation.goBack()}
        screenName="Announcement Details"
        titleStyle={styles.title}
      />
      <View style={styles.line} />
      <ScrollView contentContainerStyle={styles.scrollViewContent}>
        <View style={styles.announcementContent}>
          {/* Title */}
          <Text style={styles.announcementTitle}>
            {announcementDetails?.title}
          </Text>

          {/* Date Section */}

          {hasValidDate && (
            <View style={styles.dateContainer}>
              <Calendar />
              <Text style={styles.announcementTime}>
                {`${formattedDate?.month} ${formattedDate?.day}, ${formattedDate?.year} `}
                {formatTimeToAMPM(announcementDetails?.updated_dt ?? "") || ""}
              </Text>
            </View>
          )}

          {/* Author Info */}
          <View style={styles.authorInfo}>
            {announcementDetails?.sender_details?.image ? (
              <FastImage
                source={{
                  uri: announcementDetails?.sender_details?.image,
                }}
                style={styles.profileImage}
                resizeMode={FastImage.resizeMode.cover}
              />
            ) : (
              <ProfilePic style={styles.profileImage} />
            )}
            <Text style={styles.authorName}>
              {announcementDetails?.sender_details?.name_nn}
            </Text>
          </View>

          <Text style={styles.announcementDescription}>
            {announcementDetails?.content}
          </Text>
        </View>
      </ScrollView>
      <FooterNavbar />
      <Loader visible={isLoading} />
    </View>
  );
};

export default AnnouncementDetails;
