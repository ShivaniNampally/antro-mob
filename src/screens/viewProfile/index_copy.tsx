import React, { useEffect, useRef, useState } from "react";
import {
  View,
  TouchableOpacity,
  Image,
  Platform,
  Share,
  Text as Text1,
  BackHandler,
  FlatList,
  SafeAreaView,
} from "react-native";
import { useSelector } from "react-redux";
import { useFocusEffect } from "@react-navigation/native";
import dynamicLinks from "@react-native-firebase/dynamic-links";
import axios from "axios";

import Header from "../../components/header";
import styles from "./styles";
import { Box, Divider, HStack, Toast } from "native-base";
import { appColor } from "../../constants/colors";
import { normalize } from "../../utils/normalize";
import {
  Heart,
  User1,
  User2,
  User3,
  User4,
  Userverified,
  ViewProfileShare,
  HeartFill,
  UserIcon,
  Comment,
  AddressCard,
  Close_New,
} from "../../assets/svg";
import Texts from "../../constants/texts";
import { ActionSheet, Loader, Text } from "../../components";
import { Config as Configuration } from "../../api/config";
import Input from "../../components/Input";
import { store } from "../../redux/store";
import { handleTokenExpiry } from "../../utils/functions";

const ViewProfile = ({ navigation, route }: any) => {
  const { params } = route;
  const offset = useRef(0);
  const [profileData, setProfileData] = useState<any>();
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [totalComments, setTotalComments] = useState<number>(0);
  const [showAddressbook, setShowAddressbook] = useState<boolean>(false);
  const [profiles, setProfiles] = useState([]);
  const [newComment, setNewComment] = useState("");
  const [skillSet, setSkillSet] = useState([]);
  const [likeInProgress, setLikeInProgress] = useState(false);

  const { activeProfile } = useSelector((state: any) => state.login);

  useFocusEffect(
    React.useCallback(() => {
      getProfileData();
    }, [])
  );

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

  const shareProfile = async () => {
    const link = await dynamicLinks().buildLink({
      link: `https://antro.page.link/ViewProfile/${activeProfile?.antro_id}`,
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

  const _onScroll = (e: any) => {
    let paddingToBottom = 10;
    paddingToBottom += e.nativeEvent.layoutMeasurement.height;
    var currentOffset = e.nativeEvent.contentOffset.y;
    if (currentOffset > offset?.current) {
      if (
        e.nativeEvent.contentOffset.y >=
        e.nativeEvent.contentSize.height - paddingToBottom
      ) {
        if (!isLoading && profileData?.comments?.length < totalComments) {
          setIsLoading(true);
          setTimeout(() => {
            setIsLoading(false);
          }, 1000);
        } else {
          setCurrentPage(1);
        }
      }
    }
  };

  /**
   * API calls implementation
   */
  const getProfiles = async (selectedId: any) => {
    await axios({
      method: "get",
      url: `${Configuration.BaseURL}${Configuration.EndPoints.Profiles}`,
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        Authorization: `Bearer ${store.getState().login.access}`,
      },
    })
      .then((response: any) => {
        setIsLoading(false);
        if (response.status === 200) {
          const filteredItems = response?.data?.data?.filter(
            (item: any) => item.id !== selectedId
          );
          setProfiles(filteredItems);
          setShowAddressbook(true);
        }
      })
      .catch((error: any) => {
        setIsLoading(false);
        if (error?.response?.status == 401) {
          handleTokenExpiry(navigation);
        } else if (error?.response?.status == 400) {
          Toast.show({
            description: JSON.stringify(error?.response?.data?.errors),
          });
        } else {
          Toast.show({
            description: Texts.Common.ErrorMessage,
          });
        }
      });
  };

  const getProfileData = async () => {
    setIsLoading(true);
    await axios({
      method: "get",
      url: `${Configuration.BaseURL}${Configuration.EndPoints.GetProfileByID}${params?.ProfileID}/`,
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        Authorization: `Bearer ${store.getState().login.access}`,
      },
    })
      .then((response: any) => {
        setIsLoading(false);
        if (response.status === 200) {
          setProfileData(response?.data?.data);
          setSkillSet(response?.data?.data?.keywords);
        }
      })
      .catch((error: any) => {
        setIsLoading(false);
        if (error?.response?.status == 401) {
          handleTokenExpiry(navigation);
        } else if (error?.response?.status == 400) {
          Toast.show({
            description: JSON.stringify(error?.response?.data?.errors),
          });
        } else {
          Toast.show({
            description: Texts.Common.ErrorMessage,
          });
        }
      });
  };

  const postProfileLike = async () => {
    setIsLoading(true);
    await axios({
      method: "POST",
      url: `${Configuration.BaseURL}${Configuration.EndPoints.ProfileLikes}`,
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        Authorization: `Bearer ${store.getState().login.access}`,
      },
      data: {
        base_profile: activeProfile?.profile_id,
        other_profile: profileData?.id,
      },
    })
      .then((response: any) => {
        setIsLoading(false);
        if (response.status === 201) {
          getProfileData();
        }
      })
      .catch((error: any) => {
        setIsLoading(false);
        if (error?.response?.status == 401) {
          handleTokenExpiry(navigation);
        } else if (error?.response?.status == 400) {
          Toast.show({
            description: JSON.stringify(error?.response?.data?.errors),
          });
        } else {
          Toast.show({
            description: Texts.Common.ErrorMessage,
          });
        }
      });
  };

  const postProfileUnlike = async (selectedId: any) => {
    setIsLoading(true);
    await axios({
      method: "delete",
      url: `${Configuration.BaseURL}${Configuration.EndPoints.ProfileLikes}${activeProfile?.profile_id}/${selectedId}/`,
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        Authorization: `Bearer ${store.getState().login.access}`,
      },
      data: {
        base_profile: activeProfile?.profile_id,
        other_profile: profileData?.id,
      },
    })
      .then((response: any) => {
        setIsLoading(false);
        if (response.status === 200) {
          getProfileData();
        }
      })
      .catch((error: any) => {
        setIsLoading(false);
        if (error?.response?.status == 401) {
          handleTokenExpiry(navigation);
        } else if (error?.response?.status == 400) {
          Toast.show({
            description: JSON.stringify(error?.response?.data?.errors),
          });
        } else {
          Toast.show({
            description: Texts.Common.ErrorMessage,
          });
        }
      });
  };

  const addToAddressBook = async (selectedId: any) => {
    setIsLoading(true);
    await axios({
      method: "POST",
      url: `${Configuration.BaseURL}${Configuration.EndPoints.SavetoAddressBook}`,
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        Authorization: `Bearer ${store.getState().login.access}`,
      },
      data: {
        profile_id: selectedId,
        linked_profile_id: params?.id,
      },
    })
      .then((response: any) => {
        setIsLoading(false);
        if (response.status === 200) {
          getProfileData();
          Toast.show({ description: "Profile added to address book" });
        } else {
          Toast.show({ description: "Internal Server Error!!!" });
        }
      })
      .catch((error: any) => {
        setIsLoading(false);
        if (error?.response?.status == 401) {
          handleTokenExpiry(navigation);
        } else if (error?.response?.status == 400) {
          Toast.show({
            description: JSON.stringify(error?.response?.data?.errors),
          });
        } else {
          Toast.show({
            description: Texts.Common.ErrorMessage,
          });
        }
      });
  };

  const postProfileComments = async () => {
    setIsLoading(true);
    await axios({
      method: "POST",
      url: `${Configuration.BaseURL}${Configuration.EndPoints.PostProfileComment}`,
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        Authorization: `Bearer ${store.getState().login.access}`,
      },
      data: {
        content: newComment,
        base_profile: activeProfile.profile_id,
        other_profile: profileData?.profile_id,
        parent_comment: null,
      },
    })
      .then((response: any) => {
        setIsLoading(false);
        if (response.status === 201) {
          setNewComment("");
          getProfileData();
        }
      })
      .catch((error: any) => {
        setIsLoading(false);
        if (error?.response?.status == 401) {
          handleTokenExpiry(navigation);
        } else if (error?.response?.status == 400) {
          Toast.show({
            description: JSON.stringify(error?.response?.data?.errors),
          });
        } else {
          Toast.show({
            description: Texts.Common.ErrorMessage,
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
      <View style={styles.bottomSheetMainView}>
        <View style={[styles.bottomSheetRow]}>
          <View style={styles.moreOptionLeft}>
            <Text fontSize={"22"} fontWeight={"semibold"}>
              {Texts.Home.AntroProfiles}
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
                  addToAddressBook(item?.id);
                }}
              >
                {item?.image ? (
                  <Image
                    source={{ uri: item?.image }}
                    style={styles.cardProfileImage}
                    resizeMode="contain"
                  />
                ) : (
                  <UserIcon style={styles.defaultIcon} />
                )}
                <View style={styles.profilesListRightView}>
                  <View style={styles.row}>
                    <Text
                      fontSize={"18"}
                      fontWeight={"semibold"}
                    >{`${item?.name}`}</Text>
                  </View>
                  <Text
                    fontSize={"14"}
                    fontWeight={"regular"}
                    color={appColor.userRole}
                  >
                    {item?.designation}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          }}
        />
      </View>
    </ActionSheet>
  );

  const renderImageView = () => (
    <HStack py={"3"}>
      <Box ml={"5"}>
        {profileData?.image ? (
          <Image
            source={{ uri: profileData?.image }}
            style={styles.cardProfileImage}
            resizeMode="contain"
          />
        ) : (
          <UserIcon style={styles.defaultIcon} />
        )}
      </Box>
      <View style={styles.nameWrapper}>
        <View style={styles.nameRow}>
          <Text
            fontSize={"20"}
            fontWeight={"semibold"}
            lineHeight={"27"}
            noOfLines={1}
          >
            {`${profileData?.name}`}
          </Text>
          {profileData?.verified_by_user && (
            <Userverified style={styles.userVerified} />
          )}
        </View>
      </View>
    </HStack>
  );

  const renderDetailsSection = () => (
    <View style={styles.detailsView}>
      <Text fontSize={"14"} fontWeight={"regular"} lineHeight={"17"} my={"1"}>
        {profileData?.email}
      </Text>
      <Text fontSize={"14"} fontWeight={"regular"} lineHeight={"17"} mb={"1"}>
        {profileData?.phone_number ? profileData?.phone_number : ""}
      </Text>
      {profileData?.Profile_Verification?.is_corporate_ind ? (
        <Text
          fontSize={"14"}
          fontWeight={"bold"}
          lineHeight={"17"}
          color={"#C14F37"}
        >
          {profileData?.Profile_Verification?.is_corporate_ind
            ? activeProfile?.disabled
              ? "Previous Organisation"
              : "Corporate"
            : ""}
        </Text>
      ) : null}
      {profileData?.Profile_Verification?.is_corporate_ind ? (
        <View style={styles.countryRow}>
          <Text
            fontSize={"14"}
            fontWeight={"regular"}
            lineHeight={"17"}
            noOfLines={1}
          >
            {profileData?.company_name ? profileData?.company_name : ""}
          </Text>
          {profileData?.company_logo ? (
            <Image
              source={{ uri: profileData?.company_logo }}
              style={styles.cardCompanyImage}
              resizeMode="contain"
            />
          ) : (
            <UserIcon style={styles.defaultErrIcon} />
          )}
        </View>
      ) : null}
      {profileData?.designation ? (
        <Text
          fontSize={"14"}
          fontWeight={"regular"}
          lineHeight={"17"}
          noOfLines={1}
        >
          {profileData?.designation ? profileData?.designation : ""}
        </Text>
      ) : null}
      {profileData?.role ? (
        <Text
          fontSize={"14"}
          fontWeight={"regular"}
          lineHeight={"17"}
          noOfLines={1}
        >
          {profileData?.role ? profileData?.role : ""}
        </Text>
      ) : null}
      {profileData?.department ? (
        <Text
          fontSize={"14"}
          fontWeight={"regular"}
          lineHeight={"17"}
          noOfLines={1}
        >
          {profileData?.department ? profileData?.department : ""}
        </Text>
      ) : null}
      {profileData?.sub_department ? (
        <Text
          fontSize={"14"}
          fontWeight={"regular"}
          lineHeight={"17"}
          noOfLines={1}
        >
          {profileData?.sub_department ? profileData?.sub_department : ""}
        </Text>
      ) : null}
      {profileData?.about && (
        <Text
          fontSize={"14"}
          fontWeight={"regular"}
          lineHeight={"17"}
          noOfLines={1}
        >
          {profileData?.about ? profileData?.about : ""}
        </Text>
      )}
    </View>
  );

  const renderSkillList = () => (
    <HStack alignItems={"center"} ml={"3.5"}>
      <FlatList
        data={skillSet}
        style={{ marginHorizontal: normalize(10) }}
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
    </HStack>
  );

  const renderCurrentStatusSection = () => (
    <>
      <Divider bg={appColor.primary_light} style={styles.spacer} />
      <HStack alignItems={"center"} mt={"2"} ml={"1"}>
        <View style={styles.headerLeft}>
          <TouchableOpacity
            style={styles.rowContainer}
            onPress={() => {
              if (!profileData?.disabled) {
                if (profileData?.liked) {
                  postProfileUnlike(profileData?.id);
                } else {
                  postProfileLike();
                }
              }
            }}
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

          <Comment style={[styles.chatIcon]} />
          <Text fontSize={"14"} fontWeight={"medium"} lineHeight={"17"}>
            {profileData?.all_comments_count}
          </Text>
        </View>
        <View style={styles.headerRight}>
          {profileData?.disabled ? null : (
            <TouchableOpacity
              onPress={() => {
                getProfiles(profileData?.id);
              }}
            >
              <AddressCard />
            </TouchableOpacity>
          )}
        </View>
      </HStack>
    </>
  );

  const renderLikesSection = () => (
    <>
      <Text
        fontSize={"16"}
        fontWeight={"600"}
        lineHeight={"24"}
        style={styles.likeView}
      >
        {Texts.ViewProfile.Likes}
      </Text>

      <FlatList
        data={[<User1 />, <User2 />, <User3 />, <User4 />]}
        style={styles.likelist}
        showsHorizontalScrollIndicator={false}
        horizontal
        renderItem={({ item, index }) => {
          return (
            <TouchableOpacity style={styles.itemButton}>
              {item}
            </TouchableOpacity>
          );
        }}
      />
    </>
  );

  const _renderCommentsItem = (item: any) => {
    const date = new Date(item?.created_at);
    const timeString = date.toLocaleTimeString([], {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
    return (
      <View style={styles.commentMainView}>
        <View style={styles.iconView}>
          {item?.commenter_image ? (
            <Image
              source={{ uri: item?.commenter_image }}
              style={styles.commenterIcon}
              resizeMode="contain"
            />
          ) : (
            <UserIcon style={styles.defaultIcon} />
          )}
        </View>
        <View style={styles.labelbox}>
          <View style={styles.view1}>
            <View style={styles.view2}>
              <Text style={styles.name}>{item?.commenter}</Text>
              <Text style={styles.time}>{timeString}</Text>
            </View>
          </View>

          <Text style={styles.comment} ellipsizeMode="tail" noOfLines={2}>
            {item?.content}
          </Text>
        </View>
      </View>
    );
  };

  const _renderEmptyCommentsSection = () => (
    <View style={styles.emptyCommentView}>
      <Text style={styles.emptyComment}>No Comments!</Text>
    </View>
  );

  const renderCommentsSection = () => (
    <View>
      <FlatList
        data={profileData?.comments}
        renderItem={({ item }) => _renderCommentsItem(item)}
        keyExtractor={(item) => String(item?.id)}
        style={styles.scrollView}
        contentContainerStyle={styles.contentContainer}
        extraData={profileData?.comments}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={_renderEmptyCommentsSection}
        ListHeaderComponent={
          <Text
            fontSize={"16"}
            fontWeight={"600"}
            lineHeight={"24"}
            style={styles.commentLabel}
          >
            {Texts.ViewProfile.Comments}
          </Text>
        }
      />
    </View>
  );

  const renderTypebar = () => (
    <View style={styles.typebarContainer}>
      <Input
        containerStyle={styles.input}
        placeholder="Add Comment"
        value={newComment}
        onChangeText={(text) => setNewComment(text)}
      />
      <TouchableOpacity
        style={styles.postButton}
        onPress={() => {
          if (newComment !== "") postProfileComments();
        }}
      >
        <Text style={styles.btnLabel}>Post</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.container}>
        <Header
          screenName={Texts.ViewProfile.ViewProfile}
          onPressBack={() => navigation.goBack()}
          showBackArrow
          headerRightContent={
            <TouchableOpacity
              onPress={() => {
                if (!profileData.disabled) shareProfile();
              }}
            >
              <ViewProfileShare />
            </TouchableOpacity>
          }
        />
        <View
          style={{
            ...styles.profileCardView,
            backgroundColor: profileData?.disabled
              ? appColor.grey
              : appColor.smoke_white,
          }}
        >
          {renderImageView()}

          {renderDetailsSection()}

          {renderSkillList()}

          {renderCurrentStatusSection()}
        </View>

        <View>
          {renderLikesSection()}

          {renderCommentsSection()}

          {renderAddressbooklist()}
        </View>
        {!activeProfile?.disabled && renderTypebar()}
        <Loader visible={isLoading} />
      </View>
    </SafeAreaView>
  );
};

export default ViewProfile;
