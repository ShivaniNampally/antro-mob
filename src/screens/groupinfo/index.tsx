import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Modal,
  TextInput,
  Platform,
  PermissionsAndroid,
  BackHandler,
  SafeAreaView,
} from "react-native";
import { Divider, Pressable, Toast } from "native-base";
import Icon from "react-native-vector-icons/FontAwesome";
import { check, PERMISSIONS, request, RESULTS } from "react-native-permissions";
import {
  CameraOptions,
  launchCamera,
  launchImageLibrary,
} from "react-native-image-picker";
import axios from "axios";
import FastImage from "react-native-fast-image";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";

// local imports
import { styles } from "./styles";
import Header from "../../components/header";
import {
  AddMembers,
  Close_New,
  Edit,
  ImgPlaceholder,
  Invitelink,
  Update,
  UserIcn,
} from "../../assets/svg";
import { showSettingsAlert } from "../../utils/permissions";
import { ActionSheet, Loader } from "../../components";
import { appColor } from "../../constants/colors";
import { apiService } from "../../api/apiservice";
import { Config as Configuration } from "../../api/config";
import { Details, GroupInfo } from "./IGroupInfoInterface";
import { handleTokenExpiry } from "../../utils/functions";
import { SCREEN_NAMES } from "../../constants";

const ChatGroupInfo = ({ route, navigation }: any) => {
  const { t } = useTranslation();
  const { chatGroupId } = route.params;
  const { access } = useSelector((state: any) => state.login);
  const [isLoading, setIsLoading] = useState(false);
  const [cameraResult, setCameraResult] = useState<string>("");
  const [showImageOptions, setShowImageOptions] = useState(false);
  const [cameraPermission, setCameraPermission] = useState(false);
  const [groupInfo, setGroupInfo] = useState<GroupInfo>();
  const [userImage, setUserImage] = useState("");
  const [descriptionVisible, setDescriptionModalVisible] = useState(false);
  const [groupDescription, setGroupDescription] = useState("");
  const [groupNameModalVisible, setGroupNameModalVisible] = useState(false);
  const [groupName, setGroupName] = useState("");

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
    getGroupDetails();
  }, []);
  const getGroupDetails = async () => {
    setIsLoading(true);
    await apiService
      .get({
        endPoint: `${Configuration.BaseURL}${Configuration.EndPoints.GroupDetails}${chatGroupId}/`,
        withCredentials: true,
      })
      .then((response: any) => {
        setIsLoading(false);
        if (response?.status == 200) {
          setGroupInfo(response?.data?.data);
          setGroupDescription(response?.data?.data?.description);
          setGroupName(response?.data?.data?.name_nn);
        } else {
          setIsLoading(false);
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

  const updateGroupDescription = async () => {
    setIsLoading(true);
    await apiService
      .patch({
        endPoint: `${Configuration.BaseURL}${Configuration.EndPoints.UpdateGroup}${chatGroupId}/`,
        withCredentials: true,
        payload: { description: groupDescription },
      })
      .then((response: any) => {
        setIsLoading(false);
        if (response?.status === 200) {
          setGroupDescription(response?.data?.data?.description);
          setModalVisible(false);
        }
      })
      .catch((error) => {
        setGroupDescription(groupInfo?.description ?? "");
        setModalVisible(false);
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
  const updateGroupName = async () => {
    setIsLoading(true);
    await apiService
      .patch({
        endPoint: `${Configuration.BaseURL}${Configuration.EndPoints.UpdateGroup}${chatGroupId}/`,
        withCredentials: true,
        payload: { name_nn: groupName },
      })
      .then((response: any) => {
        setIsLoading(false);
        if (response?.status === 200) {
          setGroupName(response?.data?.data?.name_nn);
          setGroupNameModalVisible(false);
        }
      })
      .catch((error) => {
        setGroupName(groupInfo?.name_nn ?? "");
        setGroupNameModalVisible(false);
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
  const updateGroupImage = async (details: Details) => {
    setIsLoading(true);
    const formData: FormData = new FormData();
    formData.append("image", {
      uri:
        Platform.OS === "ios"
          ? details?.uri.replace("file://", "")
          : details?.uri,
      name: details?.fileName,
      type: details?.type,
    });
    await axios({
      url: `${Configuration.BaseURL}${Configuration.EndPoints.UpdateGroup}${chatGroupId}/`,
      method: "PATCH",
      data: formData,
      headers: {
        Accept: "application/json",
        "Content-Type": "multipart/form-data",
        "cache-control": "no-cache",
        Authorization: "Bearer " + `${access}`,
      },
      transformRequest: (data, headers) => {
        return formData;
      },
    })
      .then((response: any) => {
        setIsLoading(false);
        if (response?.status === 200) {
          Toast.show({ description: "Image Updated Successfully" });
        }
      })
      .catch((error) => {
        setModalVisible(false);
        setUserImage("");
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

  const checkPermissions = async () => {
    try {
      let permissionStatus;
      if (Platform.OS === "ios") {
        permissionStatus = await check(PERMISSIONS.IOS.CAMERA);
        if (permissionStatus === RESULTS.DENIED) {
          permissionStatus = await request(PERMISSIONS.IOS.CAMERA);
        }
      } else if (Platform.OS === "android") {
        permissionStatus = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.CAMERA
        );
      }
      if (
        permissionStatus === RESULTS.GRANTED ||
        permissionStatus === PermissionsAndroid.RESULTS.GRANTED
      ) {
        setCameraResult(permissionStatus);
        setShowImageOptions(true);
      } else if (
        permissionStatus === RESULTS.DENIED ||
        permissionStatus === PermissionsAndroid.RESULTS.DENIED
      ) {
        setCameraPermission(false);
        Toast.show({ description: "Camera permission denied." });
      } else if (
        permissionStatus === RESULTS.BLOCKED ||
        permissionStatus === PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN
      ) {
        setCameraPermission(false);
        showSettingsAlert("camera");
      }
    } catch (error) {
      console.error("Error checking camera permissions:", error);
      Toast.show({
        description: "An error occurred while checking permissions.",
      });
    }
  };

  const invokeLaunchCamera = () => {
    if (cameraResult != RESULTS.GRANTED) {
      checkPermissions();
    } else {
      setShowImageOptions(true);
    }
  };

  const showCamera = async () => {
    const options: CameraOptions = {
      mediaType: "photo",
      cameraType: "front",
      quality: 1,
      includeBase64: true,
      includeExtra: true,
    };
    try {
      const response: any = await launchCamera(options);
      const details = response.assets[0];
      setUserImage(details?.uri);
      setShowImageOptions(false);
      await updateGroupImage(details);
    } catch (error) {
      setIsLoading(false);
    }
  };

  const uploadFromGallery = async () => {
    const options: CameraOptions = {
      mediaType: "photo",
      quality: 1,
      includeBase64: true,
      includeExtra: true,
    };
    try {
      const response: any = await launchImageLibrary(options);
      if (response.didCancel) {
        return;
      } else if (response?.error) {
        Toast.show({
          description: "Error while uploading image from gallery.",
        });
      } else if (response?.assets && response.assets.length > 0) {
        const details = response.assets[0];
        setUserImage(details?.uri);
        setShowImageOptions(false);
        await updateGroupImage(details);
      }
    } catch (error) {
      setIsLoading(false);
    }
  };

  const handleGroupnameCloseModal = () => {
    setGroupNameModalVisible(false);
  };

  const handleGroupDescriptionCloseModal = () => {
    setDescriptionModalVisible(false);
  };

  const renderImageOptions = () => (
    <ActionSheet
      isOpen={showImageOptions}
      onClose={() => setShowImageOptions(false)}
    >
      <View style={styles.bottomSheetMainView}>
        <View style={[styles.bottomSheetRow, { justifyContent: "flex-end" }]}>
          <TouchableOpacity onPress={() => setShowImageOptions(false)}>
            <Close_New />
          </TouchableOpacity>
        </View>
        <Text style={styles.bottomText}>
          {t("Texts.CreateProfile.ImageOptions.SelectOption")}
        </Text>
        <TouchableOpacity
          style={styles.bottomSheetRow}
          onPress={() => showCamera()}
        >
          <Text style={styles.bottomSheetText}>
            {t("Texts.CreateProfile.ImageOptions.Camera")}
          </Text>
        </TouchableOpacity>
        <Divider
          bg={appColor.primary_light}
          width={"90%"}
          style={styles.headerSection}
        />
        <TouchableOpacity
          style={styles.bottomSheetRow}
          onPress={() => uploadFromGallery()}
        >
          <Text style={styles.bottomSheetText}>
            {t("Texts.CreateProfile.ImageOptions.Gallery")}
          </Text>
        </TouchableOpacity>
      </View>
    </ActionSheet>
  );

  const renderNameModal = () => (
    <Modal
      visible={groupNameModalVisible}
      animationType="slide"
      transparent={false}
      onRequestClose={() => setGroupNameModalVisible(false)}
    >
      <View style={styles.fullScreenModalContainer}>
        <View style={styles.modalHeader1}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>
              {t("Texts.GroupInfo.GroupName")}
            </Text>
          </View>
          <TouchableOpacity onPress={handleGroupnameCloseModal}>
            <Icon name="close" size={24} color={appColor.black} />
          </TouchableOpacity>
        </View>
        <View style={styles.descriptionContainer}>
          <TextInput
            multiline
            style={styles.descriptionTextInput}
            value={groupName}
            onChangeText={setGroupName}
            placeholder="Group name"
            textAlignVertical="top"
          />
          <View style={styles.underline} />
        </View>

        {/* Actions: Cancel & OK Buttons */}
        <View style={styles.modalContent}>
          <View style={styles.horizontalLine} />
          <View style={styles.modalActions}>
            <TouchableOpacity
              onPress={() => setGroupNameModalVisible(false)}
              style={styles.modalCancelButton}
            >
              <Text style={styles.modalCancelText}>
                {t("Texts.Settings.Cancel")}
              </Text>
            </TouchableOpacity>

            <View style={styles.verticalDivider} />

            <TouchableOpacity
              onPress={updateGroupName}
              style={styles.modalOkButton}
            >
              <Text style={styles.modalOkText}>{t("Texts.GroupInfo.Ok")}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );

  const renderDescriptionModal = () => (
    <Modal
      visible={descriptionVisible}
      animationType="slide"
      transparent={false}
      onRequestClose={() => setDescriptionModalVisible(false)}
    >
      <View style={styles.fullScreenModalContainer}>
        <View style={styles.modalHeader1}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Group Description</Text>
          </View>
          <TouchableOpacity onPress={handleGroupDescriptionCloseModal}>
            <Icon name="close" size={24} color={appColor.black} />
          </TouchableOpacity>
        </View>
        <View style={styles.descriptionContainer}>
          <TextInput
            multiline
            style={styles.descriptionTextInput}
            value={groupDescription}
            onChangeText={setGroupDescription}
            placeholder="Add a description for the group..."
            textAlignVertical="top"
          />
          <View style={styles.underline} />
          <Text style={styles.modalInfoText}>
            The group description is visible to members of this group and people
            invited to this group.
          </Text>
        </View>

        {/* Actions: Cancel & OK Buttons */}
        <View style={styles.modalContent}>
          <View style={styles.horizontalLine} />
          <View style={styles.modalActions}>
            <TouchableOpacity
              onPress={() => setModalVisible(false)}
              style={styles.modalCancelButton}
            >
              <Text style={styles.modalCancelText}>
                {t("Texts.Settings.Cancel")}
              </Text>
            </TouchableOpacity>

            <View style={styles.verticalDivider} />

            <TouchableOpacity
              onPress={updateGroupDescription}
              style={styles.modalOkButton}
            >
              <Text style={styles.modalOkText}>OK</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView>
        <Header
          showBackArrow
          onPressBack={() =>
            navigation.navigate(SCREEN_NAMES.ChatDetail, {
              chat_group_id: chatGroupId,
            })
          }
          style={styles.header}
        />
        <View style={styles.profileContainer}>
          <View style={styles.imageContainer}>
            <Pressable
              onPress={() => groupInfo?.is_admin_ind && invokeLaunchCamera()}
            >
              {groupInfo?.image || userImage !== "" ? (
                <>
                  <FastImage
                    source={{
                      uri: userImage ? userImage : groupInfo?.image,
                    }}
                    style={styles.profileImage}
                  />
                  {groupInfo?.is_admin_ind && (
                    <View style={styles.editIcon}>
                      <Update />
                    </View>
                  )}
                </>
              ) : (
                <ImgPlaceholder />
              )}
            </Pressable>
          </View>

          <Text style={styles.profileName}>
            {groupName}
            {groupInfo?.is_admin_ind && (
              <TouchableOpacity
                onPress={() => setGroupNameModalVisible(true)}
                style={{ paddingLeft: 10 }}
              >
                <Edit style={{ width: 10, height: 10 }} />
              </TouchableOpacity>
            )}
          </Text>
          <Text style={styles.groupInfo}>
            {`${t("Texts.GroupInfo.Group")} • ${groupInfo?.members_count} ${t(
              "Texts.GroupInfo.Members"
            )}`}
          </Text>
        </View>

        <TouchableOpacity
          style={styles.descriptionContainer}
          onPress={() =>
            groupInfo?.is_admin_ind && setDescriptionModalVisible(true)
          }
        >
          <Text style={styles.descriptionTitle}>Description :</Text>
          <Text style={styles.descriptionText}>{groupDescription}</Text>
        </TouchableOpacity>

        <View style={styles.membersContainer}>
          <Text style={styles.memberTitle}>
            {groupInfo?.members_count} members
          </Text>
          <TouchableOpacity style={styles.addMemberButton}>
            <AddMembers style={styles.icon} />
            <Text style={styles.addMemberText}>Add members</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.addMemberButton}>
            <Invitelink style={styles.icon} />
            <Text style={styles.addMemberText}>Invite via link</Text>
          </TouchableOpacity>

          {groupInfo?.members.map((member, index) => (
            <View key={index} style={styles.memberList}>
              <View style={styles.memberIcon}>
                {member?.profile_picture ? (
                  <FastImage
                    source={{ uri: member?.profile_picture }}
                    style={[styles.memberIcon, styles.margin]}
                  />
                ) : (
                  <UserIcn style={styles.profileImage} />
                )}
              </View>
              <Text
                style={styles.memberName}
                ellipsizeMode="tail"
                numberOfLines={1}
              >
                {member?.name}
              </Text>
              {member?.is_admin && (
                <View style={styles.adminBox}>
                  <Text style={styles.adminText}>Admin</Text>
                </View>
              )}
            </View>
          ))}
        </View>
        <Loader visible={isLoading} />
        {renderImageOptions()}
        {renderNameModal()}
        {renderDescriptionModal()}
      </ScrollView>
    </SafeAreaView>
  );
};

export default ChatGroupInfo;
