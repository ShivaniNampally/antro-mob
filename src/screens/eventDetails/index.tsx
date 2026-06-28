import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Modal,
  BackHandler,
} from "react-native";
import Icon from "react-native-vector-icons/FontAwesome5";
import LinearGradient from "react-native-linear-gradient";
import { appColor } from "../../constants/colors";
import {
  Calendar,
  Delete1,
  EventsIcon,
  JPGIcon,
  MP4Icon,
  PDFIcon,
  ProfilePic,
  Trash,
  XSLIcon,
} from "../../assets/svg";
import Header from "../../components/header";
import { styles } from "./styles";
import FontAwesome5 from "react-native-vector-icons/FontAwesome5";
import { apiService } from "../../api/apiservice";
import { Config as Configuration } from "../../api/config";
import { EventItem, FormattedDate } from "../messages/IMessagesInterface";
import { Toast } from "native-base";
import {
  formatEventsDateTime,
  formatTimeToAMPM,
  getUrlExtension,
  handleTokenExpiry,
} from "../../utils/functions";
import { Loader } from "../../components";
import { eventTabs } from "../../constants/constants";
import FileViewer from "react-native-file-viewer";
import RNFS from "react-native-fs";
import FastImage from "react-native-fast-image";
import { useTranslation } from "react-i18next";

const EventDetails = ({ route, navigation }: any) => {
  const { t } = useTranslation();
  const { event_id } = route.params;
  const [isLoading, setIsLoading] = useState(false);
  const [selectedTab, setSelectedTab] = useState("Details");
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedMember, setSelectedMember] = useState<string | null>(null);
  const [eventDetails, setEventDetails] = useState<EventItem | null>(null);

  useEffect(() => {
    getEventDetails();
  }, []);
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

  const getEventDetails = async () => {
    setIsLoading(true);
    await apiService
      .get({
        endPoint: `${Configuration.BaseURL}${Configuration.EndPoints.EventDetails}${event_id}/`,
        withCredentials: true,
      })
      .then((response: any) => {
        setIsLoading(false);
        if (response?.status == 200) {
          setEventDetails(response?.data?.data);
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
  const handleDeleteMember = async () => {
    if (!selectedMember) return;

    const memberToDelete = eventDetails?.members.find(
      (member) => member.name_nn === selectedMember
    );

    if (!memberToDelete) return;

    setIsLoading(true);

    await apiService
      .delete({
        endPoint: `${Configuration.BaseURL}${Configuration.EndPoints.removeEventMember}${event_id}/${memberToDelete.profile_id}/`,
        withCredentials: true,
        payload: {},
      })
      .then((response: any) => {
        setIsLoading(false);
        if (response?.status === 200) {
          getEventDetails();
          setSelectedMember(null);
          setShowDeleteModal(false);
        }
      })
      .catch((error) => {
        setIsLoading(false);
        setShowDeleteModal(false);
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
  const openFile = async (fileUrl: string) => {
    const extension = getUrlExtension(fileUrl);
    const localFile = `${RNFS.DocumentDirectoryPath}/temporaryfile.${extension}`;

    const options = {
      fromUrl: fileUrl,
      toFile: localFile,
    };

    RNFS.downloadFile(options)
      .promise.then(() => FileViewer.open(localFile))
      .then(() => {})
      .catch((error: any) => {
        Toast.show({ description: "Error opening File!!!" });
      });
  };

  const renderContent = () => {
    switch (selectedTab) {
      case "Details":
        return (
          <ScrollView style={styles.tabContent}>
            <Text style={styles.aboutTitle}>About Event:</Text>
            <Text style={styles.descriptionText}>
              {eventDetails?.description_nn}
            </Text>
          </ScrollView>
        );
      case "Members":
        return (
          <ScrollView style={[styles.tabContent, styles.padding]}>
            <Text style={styles.memberTitle}>Event Members:</Text>
            {eventDetails?.members && eventDetails.members?.length > 0 ? (
              eventDetails.members.map((member, index) => (
                <View key={index} style={styles.memberItem}>
                  <View style={styles.memberContainer}>
                    {member?.image ? (
                      <FastImage
                        source={{
                          uri: member?.image,
                        }}
                        style={styles.profileImage}
                      />
                    ) : (
                      <ProfilePic style={styles.profileImage} />
                    )}
                    <Text style={styles.memberName}>{member?.name_nn}</Text>
                  </View>
                  <TouchableOpacity
                    onPress={() => {
                      setSelectedMember(member?.name_nn);
                      setShowDeleteModal(true);
                    }}
                  >
                    <Trash />
                  </TouchableOpacity>
                </View>
              ))
            ) : (
              <Text style={styles.noAttachmentsMessage}>
                No members available for this event.
              </Text>
            )}
          </ScrollView>
        );

      case "Attachments":
        return (
          <ScrollView style={styles.tabContent}>
            <Text style={styles.memberTitle}>Event Attachments:</Text>
            {eventDetails?.attachments &&
            eventDetails.attachments.length > 0 ? (
              eventDetails.attachments.map((attachment, index) => (
                <TouchableOpacity
                  key={index}
                  style={styles.attachmentItem}
                  onPress={() => openFile(attachment?.file)} // Call openFile with the file URL
                >
                  {/* Display icons based on file type */}
                  {attachment.file_name.endsWith(".pdf") && <PDFIcon />}
                  {(attachment.file_name.endsWith(".jpg") ||
                    attachment.file_name.endsWith(".jpeg") ||
                    attachment.file_name.endsWith(".png")) && <JPGIcon />}
                  {attachment.file_name.endsWith(".mp4") && <MP4Icon />}
                  {(attachment.file_name.endsWith(".xlsx") ||
                    attachment.file_name.endsWith(".xls")) && (
                    <XSLIcon width={24} height={24} />
                  )}

                  <View style={styles.attachementtContainer}>
                    <Text style={styles.attachmentText}>
                      {attachment.file_name.replace(/\.[^/.]+$/, "")}
                      {/* Filename without extension */}
                    </Text>
                    {/* Display filename with extension */}
                    <Text style={styles.attachmentSubText}>
                      {attachment.file_name} {/* Filename with extension */}
                    </Text>
                  </View>
                </TouchableOpacity>
              ))
            ) : (
              <Text style={styles.noAttachmentsMessage}>
                No attachments available for this event.
              </Text>
            )}
          </ScrollView>
        );

      default:
        return null;
    }
  };

  const formatDate = (timestamp: any) => {
    const { day, month } = formatEventsDateTime(timestamp);

    const formattedDay = day.padStart(2, "0");
    const formattedMonth = month.slice(0, 3);

    return { formattedDay, formattedMonth };
  };
  const { formattedDay, formattedMonth } = formatDate(
    eventDetails?.start_datetime
  );
  const formattedStartDate: FormattedDate | null = formatEventsDateTime(
    eventDetails?.start_datetime ?? ""
  );
  const formattedEndDate: FormattedDate | null = formatEventsDateTime(
    eventDetails?.end_datetime ?? ""
  );
  const formattedCreatedByDate: FormattedDate | null = formatEventsDateTime(
    eventDetails?.created_dt ?? ""
  );
  return (
    <View style={styles.container}>
      {/* Static Header */}
      <View style={styles.imageContainer}>
        {eventDetails?.banner ? (
          <FastImage
            source={{ uri: eventDetails?.banner }}
            style={styles.eventImage}
            resizeMode={FastImage.resizeMode.cover}
          />
        ) : (
          <View style={styles.eventImage}>
            <EventsIcon />
          </View>
        )}
        <LinearGradient
          colors={["rgba(0, 0, 0, 0.4)", "rgba(0, 0, 0, 0)"]}
          style={styles.gradientOverlay}
        >
          <Header
            showBackArrow
            onPressBack={() => navigation.goBack()}
            screenName="Event Details"
            titleStyle={styles.header}
            backIconColor
          />
        </LinearGradient>
      </View>

      {/* Scrollable content */}
      <ScrollView style={styles.detailsContainer}>
        <View style={styles.titleContainer}>
          <Text style={styles.eventTitle}>{eventDetails?.title}</Text>
          <View style={styles.priceContainer}>
            <View style={styles.iconPriceContainer}>
              <FontAwesome5
                name="dollar-sign"
                size={20}
                color={appColor.black}
              />
              <Text style={styles.eventPrice}>
                {eventDetails?.payment ? eventDetails.payment : "0"}
              </Text>
            </View>

            <LinearGradient
              colors={appColor.gradientBtnColors}
              style={styles.dateContainer}
            >
              <Text style={styles.monthText}>{formattedDay}</Text>
              <Text style={styles.dateText}>{formattedMonth}</Text>
            </LinearGradient>
          </View>
        </View>
        {/* pending image */}
        <View style={styles.organizerContainer}>
          {eventDetails?.profile_fk?.image ? (
            <FastImage
              source={{
                uri: eventDetails?.profile_fk?.image,
              }}
              style={styles.organizerImage}
            />
          ) : (
            <ProfilePic style={styles.organizerImage} />
          )}
          <View style={styles.organizerDetails}>
            <Text style={styles.organizerName}>
              Organized by:{" "}
              <Text style={styles.boldText}>
                {eventDetails?.profile_fk?.name_nn}
              </Text>
            </Text>

            <Text style={styles.CreateEventDate}>
              {`${formattedCreatedByDate?.month} ${formattedCreatedByDate?.day}, ${formattedCreatedByDate?.year} at `}

              {formatTimeToAMPM(eventDetails?.created_dt ?? "") || ""}
            </Text>
          </View>
        </View>

        <View style={styles.iconRow}>
          <Calendar style={styles.calendarIcon} />
          <Text style={styles.eventDate}>
            {`${formattedStartDate?.month} ${formattedStartDate?.day}, ${formattedStartDate?.year} at `}

            {formatTimeToAMPM(eventDetails?.start_datetime ?? "") || ""}
            {eventDetails?.end_datetime
              ? ` - ${formattedEndDate?.month} ${formattedEndDate?.day}, ${
                  formattedEndDate?.year
                } ${formatTimeToAMPM(eventDetails?.end_datetime ?? "") || ""}`
              : ""}
          </Text>
        </View>
        <View style={styles.iconRow}>
          <Icon
            name="map-marker-alt"
            size={16}
            color={appColor.greyText}
            style={styles.locationIcon}
          />
          <Text style={styles.eventLocation}>
            {eventDetails?.location_fk?.name_nn}
          </Text>
        </View>

        <View style={styles.tabsContainer}>
          {eventTabs.map((tab) => (
            <TouchableOpacity
              key={tab}
              style={[
                styles.tabButton,
                selectedTab === tab && styles.selectedTab,
              ]}
              onPress={() => setSelectedTab(tab)}
            >
              <Text
                style={[
                  styles.tabText,
                  selectedTab === tab && styles.selectedTabText,
                ]}
              >
                {tab}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {renderContent()}
      </ScrollView>

      {/* Delete Confirmation Modal */}
      <Modal transparent={true} visible={showDeleteModal} animationType="slide">
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Delete1 />
            <Text style={styles.modalTitle}>Remove this member?</Text>
            <Text style={styles.modalText}>
              Are you sure you want to remove {selectedMember} from this
              event?This action cannot be undone.
            </Text>

            <TouchableOpacity
              style={styles.RemoveButton}
              onPress={handleDeleteMember}
            >
              <Text style={styles.buttonText}>
                {t("Texts.CreateProfile.ImageOptions.Remove")}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => setShowDeleteModal(false)}
            >
              <Text style={styles.buttonText}>
                {t("Texts.Settings.Cancel")}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
      <Loader visible={isLoading} />
    </View>
  );
};

export default EventDetails;
