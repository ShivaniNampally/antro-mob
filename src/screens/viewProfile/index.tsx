import React, { useEffect, useRef, useState } from "react";
import {
  View,
  TouchableOpacity,
  Platform,
  Share,
  BackHandler,
  FlatList,
  ScrollView,
  Text as Text1,
  SafeAreaView,
  Keyboard,
  Modal,
  TouchableWithoutFeedback,
  KeyboardAvoidingView,
} from "react-native";
import { useSelector } from "react-redux";
import { useFocusEffect } from "@react-navigation/native";
import dynamicLinks from "@react-native-firebase/dynamic-links";
import LinearGradient from "react-native-linear-gradient";
import { Toast } from "native-base";
import FastImage from "react-native-fast-image";
import { useTranslation } from "react-i18next";
import { TextInput } from "react-native-paper";

import Header from "../../components/header";
import styles from "./styles";
import { appColor } from "../../constants/colors";
import {
  Heart,
  ViewProfileShare,
  HeartFill,
  UserIcon,
  CompleteTag,
  IncompleteTag,
  Send,
  Email1,
  Phone1,
  Comment,
  AddressCard,
  Close_New,
  ComingSoon,
  SendFill,
  Check,
  VerifiedIcon,
  Trash1,
} from "../../assets/svg";
import { ActionSheet, Button, Text } from "../../components";
import { Config, Config as Configuration } from "../../api/config";
import { apiService } from "../../api/apiservice";
import { SCREEN_NAMES } from "../../constants";
import { setActiveBottomTabIndex } from "../../redux/reducers/login";
import { formatCommentDate, handleTokenExpiry } from "../../utils/functions";
import ViewSkeleton from "../../components/skeleton/viewSkeleton";
import Texts from "../../constants/texts";
import { selectPermissions } from "../../redux/reducers/permissions";

const ViewProfile = ({ navigation, route }: any) => {
  const { t } = useTranslation();
  const scrollRef = useRef<ScrollView | null>(null);
  const { activeProfile, user_data, access } = useSelector(
    (state: any) => state.login
  );
  const { selectedLanguage } = useSelector(selectPermissions);

  const [intialLoader, setIntialLoader] = useState(false);
  const { params } = route;
  const [profileData, setProfileData] = useState<any>();
  const [showAddressbook, setShowAddressbook] = useState<boolean>(false);
  const [profiles, setProfiles] = useState([]);
  const [newComment, setNewComment] = useState("");
  const [skillSet, setSkillSet] = useState([]);
  const [users, setUsers] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [profileStatus, setProfileStatus] = useState("");
  const [isDeleteCommentModalVisible, setDeleteCommentModalVisible] =
    useState(false);
  const [selectedCommentId, setSelectedCommentId] = useState<string>("");
  const [likeInProgress, setLikeInProgress] = useState(false);
  const [isKeyboardVisible, setKeyboardVisible] = useState(false);

  useFocusEffect(
    React.useCallback(() => {
      const loadData = async () => {
        setIntialLoader(true);
        await getProfileData();
        setIntialLoader(false);
      };

      loadData();
    }, [])
  );
  useEffect(() => {
    const backAction = () => {
      if (params?.from == "home") {
        navigation.navigate(SCREEN_NAMES.home);
        setActiveBottomTabIndex(0);
        return true;
      } else {
        navigation.goBack();
        return true;
      }
    };
    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      backAction
    );
    return () => backHandler.remove();
  }, []);

  useEffect(() => {
    const showSubscription = Keyboard.addListener("keyboardDidShow", () => {
      setKeyboardVisible(true);
    });
    const hideSubscription = Keyboard.addListener("keyboardDidHide", () => {
      setKeyboardVisible(false);
    });

    return () => {
      showSubscription.remove();
      hideSubscription.remove();
    };
  }, []);

  useEffect(() => {
    if (params?.comingFrom == "scroll")
      scrollRef?.current?.scrollToEnd({ animated: true });
  }, []);
  const shareProfile = async () => {
    const link = await dynamicLinks().buildLink({
      link: `https://antro.page.link/?link=https://dev.antrocorp.com/details?details/${activeProfile?.antro_id}&apn=com.antro`,
      domainUriPrefix: "https://antro.page.link",
      ...Texts.PlatformBundleId,
    });
    const decodedURL = decodeURIComponent(link);
    let shareMessage = `Share Your Profile\n`;
    if (Platform.OS == "android") {
      shareMessage = `${shareMessage}${decodedURL}`;
    }
    const options = {
      url: decodedURL,
      message: shareMessage,
    };
    try {
      await Share.share(options);
    } catch (error) {}
  };
  useEffect(() => {
    const ws = new WebSocket(
      `${Config.BaseWsURL}ws/profile_update/${params?.ProfileID}/?token=${access}`
    );

    ws.onopen = () => {
      console.log("Connected to WebSocket Server!");
    };

    ws.onmessage = () => {
      getProfileData();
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

  /**
   * API calls implementation
   */
  const getProfiles = async (selectedId: any) => {
    await apiService
      .get({
        endPoint: `${Configuration.BaseURL}${Configuration.EndPoints.Profiles}`,
        withCredentials: true,
      })
      .then((response: any) => {
        if (response?.status === 200) {
          const filteredItems = response?.data?.data?.filter(
            (item: any) => item.id !== selectedId
          );
          setProfiles(filteredItems);
          setShowAddressbook(true);
        }
      })
      .catch((error) => {
        if (error?.response?.status == 401) {
          handleTokenExpiry(navigation);
        } else if (error?.response?.status == 400) {
          Toast.show({
            description: JSON.stringify(error?.response?.data),
          });
        } else {
          Toast.show({
            description: t("Texts.Common.ErrorMessage"),
          });
        }
      });
  };
  const getProfileData = async () => {
    await apiService
      .get({
        endPoint: `${Configuration.BaseURL}${Configuration.EndPoints.GetProfileByID}${params?.ProfileID}/`,
        withCredentials: true,
      })
      .then((response: any) => {
        if (response?.status === 200) {
          setUsers(response?.data?.data?.likes_data);
          Keyboard.dismiss();
          setProfileData(response?.data?.data);
          setSkillSet(response?.data?.data?.keywords);
          setProfileStatus(response?.data?.data?.verification_request?.status);
        }
      })
      .catch((error) => {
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
  const toggleProfileLike = async () => {
    if (profileData?.user_fk === user_data?.id) {
      Toast.show({
        description: "You cannot like your own profile.",
      });
      return;
    }
    if (likeInProgress) return;

    setLikeInProgress(true);
    const wasLiked = profileData?.liked;
    const currentLikes = profileData?.likes_count;

    setProfileData((prev: any) => ({
      ...prev,
      liked: !wasLiked,
      likes_count: wasLiked
        ? Math.max((prev?.likes_count || 0) - 1, 0)
        : prev?.likes_count + 1,
    }));

    const likePayload = {
      base_profile_fk: activeProfile?.profile_id,
      other_profile_fk: profileData?.profile_id,
    };

    try {
      if (wasLiked) {
        // Unlike
        await apiService.delete({
          endPoint: `${Configuration.BaseURL}${Configuration.EndPoints.ProfileLikes}${activeProfile?.profile_id}/${profileData?.profile_id}/`,
          withCredentials: true,
          payload: likePayload,
        });
      } else {
        // Like
        await apiService.post({
          endPoint: `${Configuration.BaseURL}${Configuration.EndPoints.ProfileLikes}`,
          withCredentials: true,
          payload: likePayload,
        });
      }
    } catch (error: any) {
      // Rollback on failure
      setProfileData((prev: any) => ({
        ...prev,
        liked: wasLiked,
        likes_count: currentLikes,
      }));

      if (error?.response?.status == 401) {
        handleTokenExpiry(navigation);
      } else if (error?.response?.status == 400) {
        Toast.show({
          description: JSON.stringify(error?.response?.data.message),
        });
      } else {
        Toast.show({
          description: t("Texts.Common.ErrorMessage"),
        });
      }
    } finally {
      setLikeInProgress(false);
    }
  };

  const addToAddressBook = async (selectedId: any) => {
    await apiService
      .post({
        endPoint: `${Configuration.BaseURL}${Configuration.EndPoints.SavetoAddressBook}`,
        withCredentials: true,
        payload: {
          profile_id: selectedId,
          linked_profile_id: profileData?.profile_id,
        },
      })
      .then((response: any) => {
        if (response.status === 200) {
          getProfileData();
          Toast.show({
            description: "Profile added to address book",
            duration: 2000,
          });
        } else {
          Toast.show({ description: "Internal Server Error!!!" });
        }
      })
      .catch((error) => {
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

  const postProfileComments = async () => {
    await apiService
      .post({
        endPoint: `${Configuration.BaseURL}${Configuration.EndPoints.PostProfileComment}`,
        withCredentials: true,
        payload: {
          content: newComment,
          base_profile_fk: activeProfile?.profile_id,
          other_profile_fk: profileData?.profile_id,
        },
      })
      .then((response: any) => {
        if (response.status === 201) {
          setNewComment("");
          setTimeout(() => {
            scrollRef?.current?.scrollToEnd({ animated: true });
          }, 100);
          getProfileData();
        }
      })
      .catch((error) => {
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
  const handleProfileRequest = async () => {
    await apiService
      .post({
        endPoint: `${Configuration.BaseURL}${Configuration.EndPoints.SendProfileRequest}`,
        withCredentials: true,
        payload: {
          sender_fk: activeProfile?.profile_id,
          receiver_fk: profileData?.profile_id,
        },
      })
      .then((response: any) => {
        setShowRequestModal(false);
        if (response?.status === 201) {
          getProfileData();
        }
      })
      .catch((error) => {
        setShowRequestModal(false);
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
  const handleDeleteComment = async () => {
    await apiService
      .delete({
        endPoint: `${Configuration.BaseURL}${Configuration.EndPoints.DeleteComment}${selectedCommentId}/`,
        withCredentials: true,
        payload: {},
      })
      .then((response: any) => {
        if (response?.status === 200) {
          setDeleteCommentModalVisible(false);
          getProfileData();
        }
      })
      .catch((error) => {
        setDeleteCommentModalVisible(false);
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
  /**
   * UI methods implementations
   */
  const renderAddressbooklist = () => (
    <ActionSheet
      isOpen={showAddressbook}
      onClose={() => setShowAddressbook(false)}
      disableOverlay
    >
      <LinearGradient
        colors={appColor?.gradientColors}
        style={styles.bottomSheetMainView}
      >
        <View style={[styles.bottomSheetRow]}>
          <View style={styles.moreOptionLeft}>
            <Text fontSize={"22"} fontWeight={"semibold"}>
              {t("Texts.Home.AntroProfiles")}
            </Text>
          </View>
          <View style={styles.moreOptionRight}>
            <TouchableOpacity onPress={() => setShowAddressbook(false)}>
              <Close_New />
            </TouchableOpacity>
          </View>
        </View>

        <FlatList
          data={profiles}
          renderItem={({ item, index }: any) => {
            return (
              <TouchableOpacity
                style={styles.profilesList}
                key={index}
                onPress={() => {
                  setShowAddressbook(false);
                  addToAddressBook(item?.profile_id);
                }}
              >
                {item?.image ? (
                  <FastImage
                    source={{ uri: item?.image }}
                    style={styles.cardProfileImage}
                    resizeMode={FastImage.resizeMode.cover}
                  />
                ) : (
                  <UserIcon style={styles.defaultIcon} />
                )}
                <View style={styles.profilesListRightView}>
                  <Text
                    fontSize={"18"}
                    fontWeight={"semibold"}
                    alignSelf={"flex-start"}
                  >{`${item?.alias_nn}`}</Text>
                  <Text
                    fontSize={"14"}
                    fontWeight={"regular"}
                    alignSelf={"flex-start"}
                    color={appColor.userRole}
                  >
                    {item?.designation}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          }}
          ListEmptyComponent={renderEmptyContainer}
        />
      </LinearGradient>
    </ActionSheet>
  );

  const renderEmptyContainer = () => (
    <View style={styles.emptyView}>
      <Text style={styles.emptyLabel}>
        No Profiles found to Add to Addressbook!!!
      </Text>
    </View>
  );

  const renderSkillList = () => (
    <FlatList
      data={skillSet}
      showsHorizontalScrollIndicator={false}
      horizontal
      renderItem={({ item, index }) => {
        return (
          <View style={styles.skillSetView} key={index}>
            <Text1
              style={styles.skillsetLabel}
              numberOfLines={1}
              ellipsizeMode="tail"
            >
              {item}
            </Text1>
          </View>
        );
      }}
      keyExtractor={(item) => String(item)}
    />
  );

  const renderCurrentStatusSection = () => (
    <View style={styles.statusContainer}>
      <View style={styles.headerLeft}>
        <TouchableOpacity
          style={styles.row}
          onPress={toggleProfileLike}
          disabled={likeInProgress}
        >
          {profileData?.liked ? (
            <HeartFill style={[styles.heartIcon]} />
          ) : (
            <Heart style={[styles.heartIcon]} />
          )}
          <Text fontSize={"14"} fontWeight={"medium"} lineHeight={"17"}>
            {profileData?.likes_count}
          </Text>
        </TouchableOpacity>
        <View style={styles.row}>
          <Comment style={[styles.chatIcon]} />
          <Text fontSize={"14"} fontWeight={"medium"} lineHeight={"17"}>
            {profileData?.all_comments_count}
          </Text>
        </View>
      </View>
      {renderAddressCardIcon()}
    </View>
  );
  const renderAddressCardIcon = () => {
    if (
      user_data?.id !== profileData?.user_fk &&
      !profileData?.added_to_addressbook
    ) {
      return (
        <View style={styles.headerRight}>
          {profileData?.Profile_Verification?.is_disabled_ind ? null : (
            <TouchableOpacity
              onPress={() => {
                getProfiles(profileData?.profile_id);
              }}
            >
              <AddressCard />
            </TouchableOpacity>
          )}
        </View>
      );
    }
  };

  const renderLikesSection = () => {
    const maxVisibleUsers = 2;
    const remainingCount = users?.length - maxVisibleUsers;
    const renderItem = ({ item, index }: any) => {
      if (index < maxVisibleUsers) {
        return (
          <TouchableOpacity
            onPress={() =>
              navigation.push(SCREEN_NAMES.viewProfile, {
                ProfileID: item?.antro_id,
              })
            }
          >
            <FastImage source={{ uri: item?.image }} style={styles.userImage} />
          </TouchableOpacity>
        );
      } else if (index === maxVisibleUsers && remainingCount > 0) {
        return (
          <TouchableOpacity
            onPress={() =>
              navigation.navigate(SCREEN_NAMES.likesList, {
                likes: users,
              })
            }
            style={styles.userItem}
          >
            <Text style={styles.remainingCount}>+{remainingCount}</Text>
          </TouchableOpacity>
        );
      }
      return null;
    };

    return (
      <View>
        <Text
          fontSize={"16"}
          fontWeight={"600"}
          lineHeight={"24"}
          style={styles.likeView}
        >
          {t("Texts.ViewProfile.Likes")}
        </Text>

        <FlatList
          data={users?.slice(0, maxVisibleUsers + 1)} // Slice to include only two images plus remaining count
          style={styles.likelist}
          showsHorizontalScrollIndicator={false}
          horizontal
          keyExtractor={(item, index) => index.toString()}
          renderItem={renderItem}
        />
      </View>
    );
  };

  const _renderCommentsItem = (item: any) => {
    const formattedTime = formatCommentDate(item?.created_dt);

    return (
      <View style={styles.commentMainView}>
        <View style={styles.iconView}>
          {item?.commenter_image ? (
            <FastImage
              source={{ uri: item?.commenter_image }}
              style={styles.commenterIcon}
              resizeMode={FastImage.resizeMode.cover}
            />
          ) : (
            <UserIcon style={styles.defaultIcon} />
          )}
        </View>
        <TouchableOpacity
          style={styles.labelbox}
          onLongPress={() => {
            if (item?.commenter_id === user_data?.id) {
              setSelectedCommentId(item?.profile_comment_id);
              setDeleteCommentModalVisible(true);
            }
          }}
          disabled={item?.commenter_id !== user_data?.id}
        >
          <View style={styles.view1}>
            <View style={styles.view2}>
              <Text style={styles.name}>{item?.commenter}</Text>
              <Text style={styles.time}>{formattedTime}</Text>
            </View>
          </View>

          <Text style={styles.comment} ellipsizeMode="tail" numberOfLines={2}>
            {item?.content}
          </Text>
        </TouchableOpacity>
      </View>
    );
  };

  const _renderEmptyCommentsSection = () => (
    <View style={styles.emptyCommentView}>
      <Text style={styles.emptyComment}>
        {t("Texts.ViewProfile.NoComments")}
      </Text>
    </View>
  );

  const renderCommentsSection = () => {
    const sortedComments = [...(profileData?.comments || [])]?.sort(
      (a, b) =>
        new Date(a?.created_dt)?.getTime() - new Date(b?.created_dt)?.getTime()
    );

    return (
      <FlatList
        data={sortedComments}
        renderItem={({ item }) => _renderCommentsItem(item)}
        keyExtractor={(item) => String(item?.profile_comment_id)}
        style={styles.scrollView}
        contentContainerStyle={styles.contentContainer}
        extraData={profileData?.comments}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={_renderEmptyCommentsSection}
        ListHeaderComponent={
          <Text style={styles.commentLabel}>
            {t("Texts.ViewProfile.Comments")}
          </Text>
        }
      />
    );
  };

  const renderTypebar = () => (
    <View style={styles.typebarContainer}>
      <View style={styles.directionRow}>
        <TextInput
          mode="outlined"
          placeholder={t("Texts.ViewProfile.AddComment")}
          value={newComment}
          onChangeText={(text) => setNewComment(text)}
          placeholderTextColor={appColor.placeHolder}
          outlineColor={appColor.placeHolder}
          activeOutlineColor={appColor.primary_new}
          contentStyle={styles.contentStyle}
          outlineStyle={styles.outlineStyle}
          style={styles.inputStyle}
        />
        <LinearGradient
          colors={appColor.gradientBtnColors}
          style={styles.postButton}
        >
          <TouchableOpacity
            onPress={() => {
              if (newComment !== "") postProfileComments();
            }}
          >
            <Send />
          </TouchableOpacity>
        </LinearGradient>
      </View>
    </View>
  );

  const renderProfileImgAndroid = () => {
    if (Platform.OS == "android") {
      return (Platform.OS == "android" && profileData?.image !== null) ||
        profileData !== "" ? (
        <TouchableOpacity
          onPress={() =>
            navigation.navigate(SCREEN_NAMES.showProfileImage, {
              profileImage: profileData?.image,
            })
          }
        >
          <FastImage
            source={{ uri: profileData?.image }}
            style={styles.mainProfileImage}
          />
        </TouchableOpacity>
      ) : (
        <UserIcon style={styles.mainProfileImage} />
      );
    } else return null;
  };

  const renderProfileRequestButton = () => {
    return (
      <TouchableOpacity
        style={[
          profileStatus == "pending"
            ? styles.sentRequestButton
            : styles.sendRequestButton,
        ]}
        onPress={() => {
          setShowRequestModal(true);
        }}
        disabled={profileStatus === "accepted" || profileStatus === "pending"}
      >
        <View style={styles.buttonContent}>
          {profileStatus == "pending" ? (
            <Check />
          ) : profileStatus == "accepted" ? (
            <VerifiedIcon />
          ) : (
            <SendFill />
          )}
          <Text style={styles.buttonText}>
            {profileStatus == "pending"
              ? t("Texts.ViewProfile.RequestSent")
              : profileStatus == "accepted"
              ? t("Texts.ViewProfile.Approved")
              : t("Texts.ViewProfile.SendRequest")}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  const renderProfileImgiOS = () => {
    if (Platform.OS == "ios") {
      return profileData?.image !== null || profileData !== "" ? (
        <TouchableOpacity
          onPress={() =>
            navigation.navigate(SCREEN_NAMES.showProfileImage, {
              profileImage: profileData?.image,
            })
          }
        >
          <FastImage
            source={{ uri: profileData?.image }}
            style={styles.mainProfileImage1}
          />
        </TouchableOpacity>
      ) : (
        <UserIcon style={styles.mainProfileImage1} />
      );
    } else return null;
  };

  const renderUserDetails = () => {
    if (intialLoader) {
      return <ViewSkeleton />;
    } else {
      const hasPhoneNumber = profileData?.phone_number ? true : false;
      return (
        <LinearGradient
          style={
            Platform.OS == "ios"
              ? styles.userDetailsContainer1
              : styles.userDetailsContainer
          }
          colors={appColor.lightColors}
          start={{ x: 0, y: 1 }}
          end={{ x: 1, y: 1 }}
        >
          {renderProfileImgAndroid()}
          <View style={styles.inputPadding}>
            <View style={styles.nameContainer}>
              {profileData?.name_nn && profileData?.name_nn !== "" ? (
                <>
                  <Text
                    fontSize={"20"}
                    fontWeight={"semibold"}
                    lineHeight={"27"}
                    noOfLines={1}
                  >
                    {profileData?.name_nn}
                  </Text>
                  {profileData?.Profile_Verification?.is_name_verified_ind ? (
                    <CompleteTag style={styles.tag} />
                  ) : (
                    <IncompleteTag style={styles.tag} />
                  )}
                </>
              ) : null}
            </View>

            <View style={styles.roleContainer}>
              {profileData?.designation !== null && (
                <View style={styles.cancelTextView}>
                  {profileData?.designation &&
                  profileData?.designation !== "" ? (
                    <>
                      <Text
                        fontSize={"13"}
                        fontWeight={"regular"}
                        lineHeight={"17"}
                        noOfLines={1}
                      >
                        {profileData?.designation}
                      </Text>

                      {profileData?.Profile_Verification
                        ?.is_designation_verified_ind ? (
                        <CompleteTag style={styles.tag} />
                      ) : (
                        <IncompleteTag style={styles.tag} />
                      )}
                    </>
                  ) : null}
                </View>
              )}

              {profileData?.role && profileData?.designation && (
                <View style={styles.roleView} />
              )}
              {profileData?.role && profileData?.role !== "" && (
                <View style={styles.cancelTextView}>
                  {profileData?.role ? (
                    <>
                      <Text
                        fontSize={"13"}
                        fontWeight={"regular"}
                        lineHeight={"17"}
                        noOfLines={1}
                      >
                        {profileData?.role ? profileData?.role : ""}
                      </Text>

                      {profileData?.Profile_Verification
                        ?.is_role_verified_ind ? (
                        <CompleteTag style={styles.tag} />
                      ) : (
                        <IncompleteTag style={styles.tag} />
                      )}
                    </>
                  ) : null}
                </View>
              )}
            </View>

            {profileData?.company_name && profileData?.company_logo && (
              <View style={styles.logoCOntainer}>
                {profileData?.company_logo && (
                  <View style={styles.row}>
                    <FastImage
                      source={{ uri: profileData?.company_logo }}
                      style={styles.cardCompanyImage}
                      resizeMode={FastImage.resizeMode.contain}
                    />
                    <View style={styles.roleView} />
                  </View>
                )}
                <Text
                  fontSize={"14"}
                  fontWeight={"bold"}
                  lineHeight={"18"}
                  noOfLines={1}
                >
                  {profileData?.company_name ? profileData?.company_name : ""}
                </Text>
              </View>
            )}

            {profileData?.user_fk !== user_data?.id &&
              renderProfileRequestButton()}
            <View style={styles.divider} />

            {profileData?.email && profileData?.email !== "" && (
              <View style={styles.emailContainer}>
                <Email1 style={styles.rtlStyle} />
                <Text
                  fontSize={"14"}
                  fontWeight={"regular"}
                  lineHeight={"17"}
                  my={"1"}
                  ellipsizeMode="tail"
                  textAlign={"inherit"}
                >
                  {profileData?.email}
                </Text>
                {profileData?.Profile_Verification?.is_email_verified_ind ? (
                  <CompleteTag style={styles.tag} />
                ) : (
                  <IncompleteTag style={styles.tag} />
                )}
              </View>
            )}
            {hasPhoneNumber && (
              <View style={styles.phoneContainer}>
                <Phone1 style={styles.rtlStyle} />
                <Text
                  fontSize={"14"}
                  fontWeight={"regular"}
                  lineHeight={"17"}
                  my={"1"}
                  ellipsizeMode="tail"
                  textAlign={"inherit"}
                >
                  {profileData?.phone_number}
                </Text>
                {profileData?.Profile_Verification?.is_phone_verified_ind ? (
                  <CompleteTag style={styles.tag} />
                ) : (
                  <IncompleteTag style={styles.tag} />
                )}
              </View>
            )}
            {(profileData?.email || hasPhoneNumber) && (
              <View style={styles.divider} />
            )}
            {profileData?.designation && profileData?.designation !== "" && (
              <View style={styles.sectionContainer}>
                <View style={styles.row}>
                  <Text
                    fontSize={"17"}
                    fontWeight={"bold"}
                    lineHeight={"20"}
                    textAlign={"left"}
                  >
                    {t("Texts.ViewProfile.Designation")}
                  </Text>
                  {profileData?.Profile_Verification
                    ?.is_designation_verified_ind ? (
                    <CompleteTag style={styles.tag} />
                  ) : (
                    <IncompleteTag style={styles.tag} />
                  )}
                </View>
                <Text
                  fontSize={"14"}
                  fontWeight={"regular"}
                  lineHeight={"17"}
                  noOfLines={2}
                  mt={"1"}
                  mb={"5"}
                  ellipsizeMode="tail"
                  textAlign={"left"}
                >
                  {profileData?.designation ? profileData?.designation : ""}
                </Text>
              </View>
            )}

            {profileData?.department && profileData?.department !== "" && (
              <View style={styles.sectionContainer}>
                <View style={styles.row}>
                  <Text
                    fontSize={"17"}
                    fontWeight={"bold"}
                    lineHeight={"20"}
                    textAlign={"left"}
                  >
                    {t("Texts.ViewProfile.Department")}
                  </Text>
                  {profileData?.Profile_Verification
                    ?.is_department_verified_ind ? (
                    <CompleteTag style={styles.tag} />
                  ) : (
                    <IncompleteTag style={styles.tag} />
                  )}
                </View>
                <Text
                  fontSize={"14"}
                  fontWeight={"regular"}
                  lineHeight={"17"}
                  noOfLines={2}
                  mt={"1"}
                  mb={"5"}
                  ellipsizeMode="tail"
                  textAlign={"left"}
                >
                  {profileData?.department ? profileData?.department : ""}
                </Text>
              </View>
            )}

            {profileData?.sub_department &&
              profileData?.sub_department !== "" && (
                <View style={styles.sectionContainer}>
                  <View style={styles.row}>
                    <Text
                      fontSize={"17"}
                      fontWeight={"bold"}
                      lineHeight={"20"}
                      textAlign={"left"}
                    >
                      {t("Texts.ViewProfile.SubDepartment")}
                    </Text>
                    {profileData?.Profile_Verification
                      ?.is_sub_department_verified_ind ? (
                      <CompleteTag style={styles.tag} />
                    ) : (
                      <IncompleteTag style={styles.tag} />
                    )}
                  </View>
                  <Text
                    fontSize={"14"}
                    fontWeight={"regular"}
                    lineHeight={"17"}
                    noOfLines={2}
                    mt={"1"}
                    mb={"5"}
                    ellipsizeMode="tail"
                    textAlign={"left"}
                  >
                    {profileData?.sub_department
                      ? profileData?.sub_department
                      : ""}
                  </Text>
                </View>
              )}

            {/* {profileData?.website !== null && (
            <View style={styles.sectionContainer}>
              <View style={styles.row}>
                <Text fontSize={"17"} fontWeight={"bold"} lineHeight={"20"}>
                  {Texts.ViewProfile.Website}
                </Text>
                {profileData?.Profile_Verification?.is_website_verified_ind ? (
                  <CompleteTag style={styles.tag} />
                ) : (
                  <IncompleteTag style={styles.tag} />
                )}
              </View>
              <Text
                fontSize={"14"}
                fontWeight={"regular"}
                lineHeight={"17"}
                noOfLines={2}
                mt={"1"}
                mb={"5"}
                ellipsizeMode="tail"
              >
                {profileData?.website ? profileData?.website : ""}
              </Text>
            </View>
          )}

          {profileData?.location !== null && (
            <View style={styles.sectionContainer}>
              <View style={styles.row}>
                <Text fontSize={"17"} fontWeight={"bold"} lineHeight={"20"}>
                  {Texts.ViewProfile.Location}
                </Text>
                {profileData?.Profile_Verification?.is_address_verified_ind ? (
                  <CompleteTag style={styles.tag} />
                ) : (
                  <IncompleteTag style={styles.tag} />
                )}
              </View>
              <Text
                fontSize={"14"}
                fontWeight={"regular"}
                lineHeight={"17"}
                noOfLines={2}
                mt={"1"}
                mb={"5"}
                ellipsizeMode="tail"
              >
                {profileData?.location ? profileData?.location : ""}
              </Text>
            </View>
          )} */}

            {profileData?.address && (
              <View style={styles.sectionContainer}>
                <View style={styles.row}>
                  <Text
                    fontSize={"17"}
                    fontWeight={"bold"}
                    lineHeight={"20"}
                    textAlign={"left"}
                  >
                    {t("Texts.ViewProfile.Address")}
                  </Text>
                  {profileData?.Profile_Verification
                    ?.is_address_verified_ind ? (
                    <CompleteTag style={styles.tag} />
                  ) : (
                    <IncompleteTag style={styles.tag} />
                  )}
                </View>
                <Text
                  fontSize={"14"}
                  fontWeight={"regular"}
                  lineHeight={"17"}
                  noOfLines={3}
                  mt={"1"}
                  mb={"5"}
                  textAlign={"left"}
                >
                  {profileData?.address ? profileData?.address : ""}
                </Text>
              </View>
            )}

            {profileData?.city && (
              <View style={styles.sectionContainer}>
                <View style={styles.row}>
                  <Text
                    fontSize={"17"}
                    fontWeight={"bold"}
                    lineHeight={"20"}
                    textAlign={"left"}
                  >
                    {t("Texts.ViewProfile.City")}
                  </Text>
                  {profileData?.Profile_Verification?.is_city_verified_ind ? (
                    <CompleteTag style={styles.tag} />
                  ) : (
                    <IncompleteTag style={styles.tag} />
                  )}
                </View>
                <Text
                  fontSize={"14"}
                  fontWeight={"regular"}
                  lineHeight={"17"}
                  noOfLines={2}
                  mt={"1"}
                  mb={"5"}
                  textAlign={"left"}
                >
                  {profileData?.city ? profileData?.city : ""}
                </Text>
              </View>
            )}

            <View style={styles.countryRow}>
              {profileData?.country && profileData?.country !== null && (
                <View style={styles.section}>
                  <View style={[styles.row, styles.iconView]}>
                    <Text
                      fontSize={"17"}
                      fontWeight={"bold"}
                      lineHeight={"20"}
                      textAlign={"left"}
                    >
                      {t("Texts.ViewProfile.Country")}
                    </Text>
                    {profileData?.Profile_Verification
                      ?.is_country_verified_ind ? (
                      <CompleteTag style={styles.tag} />
                    ) : (
                      <IncompleteTag style={styles.tag} />
                    )}
                  </View>
                  <Text
                    fontSize={"14"}
                    fontWeight={"regular"}
                    lineHeight={"17"}
                    noOfLines={2}
                    mt={"1"}
                    mb={"5"}
                    textAlign={"left"}
                  >
                    {profileData?.country ? profileData?.country : ""}
                  </Text>
                </View>
              )}

              {profileData?.postal_code && (
                <View style={styles.section}>
                  <View style={styles.row}>
                    <Text
                      fontSize={"17"}
                      fontWeight={"bold"}
                      lineHeight={"20"}
                      textAlign={"left"}
                    >
                      {t("Texts.ViewProfile.Postal")}
                    </Text>
                    {profileData?.Profile_Verification
                      ?.is_postal_code_verified_ind ? (
                      <CompleteTag style={styles.tag} />
                    ) : (
                      <IncompleteTag style={styles.tag} />
                    )}
                  </View>
                  <Text
                    fontSize={"14"}
                    fontWeight={"regular"}
                    lineHeight={"17"}
                    noOfLines={1}
                    mt={"1"}
                    mb={"5"}
                    textAlign={"left"}
                  >
                    {profileData?.postal_code ? profileData?.postal_code : ""}
                  </Text>
                </View>
              )}
            </View>
            {profileData?.profile_data?.map((item, index) =>
              item?.value && item?.value != "" ? (
                <View key={index} style={styles.sectionContainer}>
                  <Text
                    fontSize={"17"}
                    fontWeight={"bold"}
                    lineHeight={"20"}
                    textAlign={"left"}
                  >
                    {item?.name}
                  </Text>
                  <Text
                    fontSize={"14"}
                    fontWeight={"regular"}
                    lineHeight={"17"}
                    noOfLines={4}
                    mt={"1"}
                    mb={"5"}
                    textAlign={"left"}
                  >
                    {item?.value}
                  </Text>
                </View>
              ) : null
            )}

            {profileData?.about && profileData?.about !== "" && (
              <View style={styles.sectionContainer}>
                <Text
                  fontSize={"17"}
                  fontWeight={"bold"}
                  lineHeight={"20"}
                  textAlign={"left"}
                >
                  {t("Texts.ViewProfile.About")}
                </Text>
                <Text
                  fontSize={"14"}
                  fontWeight={"regular"}
                  lineHeight={"17"}
                  noOfLines={4}
                  mt={"1"}
                  mb={"5"}
                  textAlign={"left"}
                >
                  {profileData?.about ? profileData?.about : ""}
                </Text>
              </View>
            )}
            {skillSet?.length > 0 && renderSkillList()}
          </View>

          <View style={styles.sectionSeparator}>
            {renderCurrentStatusSection()}
          </View>
        </LinearGradient>
      );
    }
  };

  const renderDeleteCommentsModal = () => (
    <Modal
      transparent={true}
      visible={isDeleteCommentModalVisible}
      animationType="slide"
    >
      <View style={styles.deleteModalContainer}>
        <View style={styles.modalContent}>
          <Trash1 />
          <Text style={styles.deleteTitle}>
            {t("Texts.ViewProfile.DeleteComment")}
          </Text>
          <Text style={styles.deleteSubTitle}>
            {t("Texts.ViewProfile.DeleteCommentLabel")}
          </Text>

          <TouchableOpacity
            style={styles.RemoveButton}
            onPress={handleDeleteComment}
          >
            <Text style={styles.deleteText}>{t("Texts.Home.Delete")}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.cancelButton}
            onPress={() => setDeleteCommentModalVisible(false)}
          >
            <Text style={styles.name}>{t("Texts.Settings.Cancel")}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );

  const showProfileRequestModal = () => (
    <Modal transparent={true} visible={showRequestModal} animationType="slide">
      <View style={styles.requestModalContainer}>
        <View style={styles.modalContent}>
          <Text style={styles.modalText}>
            {t("Texts.ViewProfile.VerficationRequestLabel")}
            <Text style={styles.boldText}> {profileData?.name_nn}</Text>
            <Text style={styles.modalText}>?</Text>
          </Text>
          <Button
            text={t("Texts.Notification.YesSend")}
            onPress={() => {
              setShowRequestModal(true);
              handleProfileRequest();
            }}
          />
          <TouchableOpacity
            style={styles.cancelButton}
            onPress={() => setShowRequestModal(false)}
          >
            <Text style={styles.cancelText}>{t("Texts.Settings.Cancel")}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );

  const showComingSoonModal = () => (
    <Modal
      visible={showModal}
      transparent={true}
      animationType="fade"
      onRequestClose={() => setShowModal(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          <TouchableOpacity
            style={styles.closeIcon}
            onPress={() => setShowModal(false)}
          >
            <Close_New />
          </TouchableOpacity>
          <ComingSoon style={styles.logo} />
          <Text style={styles.title}>{t("Texts.ComingSoon.Title")}</Text>
          <Text style={styles.subtitle}>{t("Texts.ComingSoon.SubTitle")}</Text>
          <Button
            text={t("Texts.ComingSoon.Notify")}
            onPress={() => setShowModal(false)}
            style={styles.button}
          />
        </View>
      </View>
    </Modal>
  );

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <View style={{ flex: 1 }}>
          <Header
            screenName={t("Texts.ViewProfile.ViewProfile")}
            onPressBack={() => navigation.goBack()}
            showBackArrow
            titleStyle={
              selectedLanguage == "en"
                ? styles.titleStyle
                : styles.rtlTitleStyle
            }
            style={{
              paddingRight: 15,
              paddingLeft: 10,
              paddingTop: isKeyboardVisible ? 40 : 18,
            }}
            headerRightContent={
              <TouchableOpacity onPress={() => setShowModal(true)}>
                <ViewProfileShare />
              </TouchableOpacity>
            }
          />
          <ScrollView
            ref={scrollRef}
            style={{ flex: 1 }}
            contentContainerStyle={{
              paddingBottom: 100,
              paddingTop: isKeyboardVisible ? 20 : 0,
            }}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {renderUserDetails()}
            {renderProfileImgiOS()}
            <View style={{ marginLeft: 20 }}>
              {renderLikesSection()}
              {renderCommentsSection()}
            </View>
            {renderAddressbooklist()}
          </ScrollView>

          {!activeProfile?.Profile_Verification?.is_disabled_ind &&
            renderTypebar()}
          {showComingSoonModal()}
          {showProfileRequestModal()}
          {renderDeleteCommentsModal()}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default ViewProfile;
