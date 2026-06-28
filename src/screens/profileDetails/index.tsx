import React, { useState } from "react";
import {
  View,
  TouchableOpacity,
  FlatList,
  Platform,
  Share,
  Text as Text1,
  ScrollView,
  SafeAreaView,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import dynamicLinks from "@react-native-firebase/dynamic-links";
import LinearGradient from "react-native-linear-gradient";

import Header from "../../components/header";
import styles from "./styles";
import { HStack, Toast } from "native-base";
import { appColor } from "../../constants/colors";
import { normalize } from "../../utils/normalize";
import {
  ViewProfileShare,
  UserIcon,
  CompleteTag,
  IncompleteTag,
  Email1,
  Phone1,
  Close_New,
  AddressCard,
} from "../../assets/svg";
import { ActionSheet, Loader, Text } from "../../components";
import { Config as Configuration } from "../../api/config";
import { apiService } from "../../api/apiservice";
import { SCREEN_NAMES } from "../../constants";
import { handleTokenExpiry } from "../../utils/functions";
import FastImage from "react-native-fast-image";
import { useTranslation } from "react-i18next";
import Texts from "../../constants/texts";

const ProfileDetails = ({ navigation, route }: any) => {
  const { t } = useTranslation();
  const { params } = route;
  const [profileData, setProfileData] = useState<any>();
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [showAddressbook, setShowAddressbook] = useState<boolean>(false);
  const [profiles, setProfiles] = useState([]);
  const [skillSet, setSkillSet] = useState([]);
  const [users, setUsers] = useState([]);

  useFocusEffect(
    React.useCallback(() => {
      getProfileData();
    }, [])
  );

  const shareProfile = async () => {
    const link = await dynamicLinks().buildLink({
      link: `https://antro.page.link/?link=https://dev.antrocorp.com/details?details/${profileData?.antro_id}&apn=com.antro`,
      domainUriPrefix: "https://antro.page.link",
      ...Texts.PlatformBundleId,
    });
    const decodedURL = decodeURIComponent(link);
    let shareMessage = `Share Profile\n`;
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
        setIsLoading(false);
        if (response.status === 200) {
          const filteredItems = response?.data?.data?.filter(
            (item: any) => item.profile_id !== selectedId
          );
          setProfiles(filteredItems);
          setShowAddressbook(true);
        }
      })
      .catch((error) => {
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

  const getProfileData = async () => {
    setIsLoading(true);
    await apiService
      .get({
        endPoint: `${Configuration.BaseURL}${Configuration.EndPoints.GetProfileByID}${params?.ProfileID}/`,
        withCredentials: true,
      })
      .then((response: any) => {
        setIsLoading(false);
        if (response.status === 200) {
          setUsers(response?.data?.data?.likes_data);
          setProfileData(response?.data?.data);
          setSkillSet(response?.data?.data?.keywords);
        }
      })
      .catch((error) => {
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

  const addToAddressBook = async (selectedId: any) => {
    setIsLoading(true);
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
        setIsLoading(false);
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
              {t("Texts.Home.AntroProfiles")}
            </Text>
          </View>
          <View style={styles.moreOptionRight}>
            <TouchableOpacity onPress={() => setShowAddressbook(false)}>
              <Close_New />
            </TouchableOpacity>
          </View>
        </View>
        <Text
          fontSize={"17"}
          fontWeight={"semibold"}
          textAlign={"left"}
          pb={"5"}
          style={styles.actionSheetLabel}
        >
          {t("Texts.CreateProfile.SelectProfile")}
        </Text>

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
                  <View style={styles.row}>
                    <Text fontSize={"18"} fontWeight={"semibold"}>
                      {item?.name_nn}
                    </Text>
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
          style={styles.flatList}
        />
      </View>
    </ActionSheet>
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
      <HStack alignItems={"center"} mt={"3"} mb={"3"}>
        <View style={styles.headerRight}>
          {profileData?.Profile_Verification?.is_disabled_ind ? null : (
            <TouchableOpacity
              onPress={() => {
                getProfiles(profileData?.profile_id);
              }}
              style={styles.centerView}
            >
              <Text
                fontSize={"16"}
                fontWeight={"bold"}
                lineHeight={"20"}
                color={appColor?.primary}
                pr={"5"}
              >
                {"Add to Address Book"}
              </Text>
              <AddressCard />
            </TouchableOpacity>
          )}
        </View>
      </HStack>
    </>
  );

  const renderLikesSection = () => {
    const maxVisibleUsers = 2;
    const remainingCount = users?.length - maxVisibleUsers;

    // Render each user item or the remaining count as "+X"
    const renderItem = ({ item, index }: any) => {
      if (index < maxVisibleUsers) {
        return (
          <View>
            <FastImage source={{ uri: item?.image }} style={styles.userImage} />
          </View>
        );
      } else if (index === maxVisibleUsers && remainingCount > 0) {
        return (
          <View style={styles.userItem}>
            <Text style={styles.remainingCount}>+{remainingCount}</Text>
          </View>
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

  const renderCommentsSection = () => (
    <FlatList
      data={profileData?.comments}
      renderItem={({ item }) => _renderCommentsItem(item)}
      keyExtractor={(item) => String(item?.profile_id)}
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
          {t("Texts.ViewProfile.Comments")}
        </Text>
      }
    />
  );

  const _renderCommentsItem = (item: any) => {
    const date = new Date(item?.created_dt);
    const timeString = date.toLocaleTimeString([], {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
    return (
      <View style={styles.commentMainView}>
        <View style={styles.iconView}>
          {item?.commenter_image ? (
            <FastImage
              source={{ uri: item?.commenter_image }}
              style={styles.commenterIcon}
              resizeMode={FastImage.resizeMode.contain}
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
      <Text style={styles.emptyComment}>
        {t("Texts.ViewProfile.NoComments")}
      </Text>
    </View>
  );

  const renderUserDetails = () => {
    const hasPhoneNumber = profileData?.phone_number ? true : false;
    return (
      <LinearGradient
        style={styles.gradient}
        colors={appColor.lightColors}
        start={{ x: 0, y: 1 }}
        end={{ x: 1, y: 1 }}
      >
        {profileData?.image !== null || profileData !== "" ? (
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
              resizeMode={FastImage.resizeMode.cover}
            />
          </TouchableOpacity>
        ) : (
          <UserIcon style={styles.mainProfileImage} />
        )}

        <View style={styles.infoContainer}>
          <View style={styles.nameContainer}>
            {profileData?.name_nn && profileData?.name_nn !== "" ? (
              <>
                <Text
                  fontSize={"20"}
                  fontWeight={"semibold"}
                  lineHeight={"27"}
                  noOfLines={1}
                  pl={"3"}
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

          <View style={styles.detailsContainer}>
            {profileData?.role && profileData?.data !== "" && (
              <View style={styles.detailRow}>
                <>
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
                  {profileData?.Profile_Verification
                    ?.is_designation_verified_ind ? (
                    <CompleteTag style={styles.tag} />
                  ) : (
                    <IncompleteTag style={styles.tag} />
                  )}
                </>
              </View>
            )}

            {profileData?.role && <View style={styles.verticalLine} />}

            {profileData?.role !== null && (
              <View style={styles.detailRow}>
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
                {profileData?.Profile_Verification?.is_role_verified_ind ? (
                  <CompleteTag style={styles.tag} />
                ) : (
                  <IncompleteTag style={styles.tag} />
                )}
              </View>
            )}
          </View>

          {profileData?.Profile_Verification?.is_corporate_ind && (
            <View style={styles.coperateContainer}>
              {profileData?.company_logo ? (
                <FastImage
                  source={{ uri: profileData?.company_logo }}
                  style={styles.cardCompanyImage}
                  resizeMode={FastImage.resizeMode.contain}
                />
              ) : (
                <UserIcon style={styles.defaultErrIcon} />
              )}
              <View style={styles.separator} />
              <Text
                fontSize={"14"}
                fontWeight={"regular"}
                lineHeight={"17"}
                noOfLines={1}
              >
                {profileData?.company_name ? profileData?.company_name : ""}
              </Text>
            </View>
          )}

          <View style={styles.separateLine} />

          {profileData?.email && profileData?.email !== "" && (
            <View style={styles.contactRow}>
              <Email1 />
              <Text
                fontSize={"14"}
                fontWeight={"regular"}
                lineHeight={"17"}
                my={"1"}
                ellipsizeMode="tail"
                textAlign={"inherit"}
                pl={"2"}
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
              <Phone1 />
              <Text
                fontSize={"14"}
                fontWeight={"regular"}
                lineHeight={"17"}
                my={"1"}
                ellipsizeMode="tail"
                textAlign={"inherit"}
                pl={"2"}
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
            <View style={styles.separatorLine} />
          )}

          {profileData?.designation && profileData?.designation !== "" && (
            <View style={styles.infoBlock}>
              <View style={styles.row}>
                <Text fontSize={"17"} fontWeight={"bold"} lineHeight={"20"}>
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
              >
                {profileData?.designation ? profileData?.designation : ""}
              </Text>
            </View>
          )}

          {profileData?.department && profileData?.department !== "" && (
            <View style={styles.infoBlock}>
              <View style={styles.row}>
                <Text fontSize={"17"} fontWeight={"bold"} lineHeight={"20"}>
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
              >
                {profileData?.department ? profileData?.department : ""}
              </Text>
            </View>
          )}

          {profileData?.sub_department &&
            profileData?.sub_department !== "" && (
              <View style={styles.infoBlock}>
                <View style={styles.row}>
                  <Text fontSize={"17"} fontWeight={"bold"} lineHeight={"20"}>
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
                >
                  {profileData?.sub_department
                    ? profileData?.sub_department
                    : ""}
                </Text>
              </View>
            )}

          {/* {profileData?.website !== null && (
            <View style={styles.infoBlock}>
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
            <View style={styles.infoBlock}>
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

          {profileData?.address !== null && (
            <View style={styles.infoBlock}>
              <View style={styles.row}>
                <Text fontSize={"17"} fontWeight={"bold"} lineHeight={"20"}>
                  {t("Texts.ViewProfile.Address")}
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
                noOfLines={3}
                mt={"1"}
                mb={"5"}
              >
                {profileData?.address ? profileData?.address : ""}
              </Text>
            </View>
          )}

          {profileData?.city !== null && (
            <View style={styles.infoBlock}>
              <View style={styles.row}>
                <Text fontSize={"17"} fontWeight={"bold"} lineHeight={"20"}>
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
              >
                {profileData?.city ? profileData?.city : ""}
              </Text>
            </View>
          )}

          <View style={[styles.row, { justifyContent: "flex-start" }]}>
            {profileData?.country !== null && (
              <View style={styles.infoView}>
                <View style={[styles.row, styles.iconView]}>
                  <Text fontSize={"17"} fontWeight={"bold"} lineHeight={"20"}>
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
                >
                  {profileData?.country ? profileData?.country : ""}
                </Text>
              </View>
            )}

            {profileData?.postal_code !== null && (
              <View style={styles.infoView}>
                <View style={styles.row}>
                  <Text fontSize={"17"} fontWeight={"bold"} lineHeight={"20"}>
                    {t("Texts.ViewProfile.Postal")}
                  </Text>
                  {profileData?.Profile_Verification
                    ?.is_postal_code_verified_ind ? (
                    <CompleteTag style={styles.row} />
                  ) : (
                    <IncompleteTag style={styles.row} />
                  )}
                </View>
                <Text
                  fontSize={"14"}
                  fontWeight={"regular"}
                  lineHeight={"17"}
                  noOfLines={1}
                  mt={"1"}
                  mb={"5"}
                >
                  {profileData?.postal_code ? profileData?.postal_code : ""}
                </Text>
              </View>
            )}
          </View>

          {profileData?.about !== null && (
            <View style={styles.infoBlock}>
              <Text fontSize={"17"} fontWeight={"bold"} lineHeight={"20"}>
                {t("Texts.ViewProfile.About")}
              </Text>
              <Text
                fontSize={"14"}
                fontWeight={"regular"}
                lineHeight={"17"}
                noOfLines={4}
                mt={"1"}
                mb={"5"}
              >
                {profileData?.about ? profileData?.about : ""}
              </Text>
            </View>
          )}
          {skillSet?.length > 0 && renderSkillList()}
        </View>

        <View style={styles.footer}>{renderCurrentStatusSection()}</View>
      </LinearGradient>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.safeAreaMain}>
        <Header
          screenName={t("Texts.ProfileDetails.ScreenName")}
          onPressBack={() => navigation.goBack()}
          showBackArrow
          headerRightContent={
            <TouchableOpacity
              onPress={() => {
                if (!profileData?.Profile_Verification?.is_disabled_ind)
                  shareProfile();
              }}
            >
              <ViewProfileShare />
            </TouchableOpacity>
          }
        />

        <ScrollView showsVerticalScrollIndicator={false}>
          {renderUserDetails()}
          {renderLikesSection()}

          {renderCommentsSection()}
          {renderAddressbooklist()}
        </ScrollView>
        <Loader visible={isLoading} />
      </View>
    </SafeAreaView>
  );
};

export default ProfileDetails;
