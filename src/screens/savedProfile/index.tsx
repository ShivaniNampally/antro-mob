import React, { useCallback, useEffect, useState } from "react";
import {
  FlatList,
  TouchableOpacity,
  View,
  Text as Text1,
  BackHandler,
  ImageBackground,
  SafeAreaView,
  Modal,
  TouchableHighlight,
} from "react-native";
import { Center, Toast, VStack } from "native-base";
import { useSelector } from "react-redux";
import FastImage from "react-native-fast-image";

//local imports
import styles from "./style";
import { ActionSheet, Text } from "../../components";
import {
  BriefCase,
  Comment,
  Email,
  Heart,
  HeartFill,
  Phone,
  Save,
  UnSave,
  UserIcon,
} from "../../assets/svg";
import { normalize } from "../../utils/normalize";
import { Config as Configuration } from "../../api/config";
import Header from "../../components/header";
import { SCREEN_NAMES } from "../../constants";
import { apiService } from "../../api/apiservice";
import { appColor } from "../../constants/colors";
import { handleTokenExpiry } from "../../utils/functions";
import ProfileCardSkeleton from "../../components/skeleton/cardSkeleton";
import { useTranslation } from "react-i18next";
import { selectPermissions } from "../../redux/reducers/permissions";
import { TEMPLATE_HEIGHT, TEMPLATE_WIDTH } from "../../constants/constants";
import { useFocusEffect } from "@react-navigation/native";

const SavedProfile = ({ navigation, route }: any) => {
  const { t } = useTranslation();
  const { activeProfile } = useSelector((state: any) => state.login);
  const { selectedLanguage } = useSelector(selectPermissions);
  const [profileList, setProfileList] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isUnsaveConfirmation, setIsUnsaveConfirmation] = useState(false);
  const [selectedProfile, setSelectedProfile] = useState<any>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [image, setImage] = useState("");
  const [imageType, setImageType] = useState("");
  const [cardSize, setCardSize] = useState({ width: 0, height: 0 });
  const [refreshing, setRefreshing] = useState(false);


  // useEffect(() => {
  //   getSavedProfileList();
  // }, []);

  useFocusEffect(
      useCallback(() => {
        getSavedProfileList();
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

  const handleImagePress = (uri: any, type: any) => {
    setModalVisible(true);
    setImageType(type);
    setImage(uri);
  };
  const onRefresh = useCallback(() => {
    setRefreshing(true);
    // Replace this with your actual data fetch logic
    getSavedProfileList().finally(() => {
      setRefreshing(false);
    });
  }, []);

  const renderAlias = (item: any) => {
    if (item?.alias_nn?.includes(" ")) {
      const [firstName, lastName] = item?.alias_nn.split(" ");
      return (
        <Text numberOfLines={1} ellipsizeMode="tail" style={styles.firstName}>
          {firstName} <Text style={styles.lastName}>{lastName}</Text>
        </Text>
      );
    }
    return <Text style={styles.firstName}>{item?.alias_nn}</Text>;
  };

  const handleLayout = (event: any) => {
    const { width, height } = event.nativeEvent.layout;
    setCardSize({ width, height });
  };

  const renderTemplateElements = (item: any) => {
    let template = item?.template_preference?.selected_template_fk;
    if (
      !template?.template_data?.elements ||
      !cardSize.width ||
      !cardSize.height
    )
      return null;

    const scaleX = cardSize.width / TEMPLATE_WIDTH;
    const scaleY = cardSize.height / TEMPLATE_HEIGHT;

    return template?.template_data.elements.map((element: any) => {
      const { id, type, text, value, styles: elStyles, position } = element;

      // Skip profileImage and companyLogo — render them using the existing logic
      if (id === "profileImage" || id === "companyLogo") return null;

      const commonStyle: any = {
        position: "absolute",
        left: position?.x * scaleX,
        top: position?.y * scaleY,
        width: elStyles?.width ? elStyles.width * scaleX : undefined,
        height: elStyles?.height ? elStyles.height * scaleY : undefined,
        fontSize: elStyles?.fontSize
          ? elStyles.fontSize * Math.min(scaleX, scaleY)
          : undefined,
        borderRadius: elStyles?.borderRadius
          ? elStyles.borderRadius * Math.min(scaleX, scaleY)
          : undefined,
        color: elStyles?.color,
        fontWeight: elStyles?.fontWeight,
        textAlign: elStyles?.textAlign,
        // Include any other needed styles here
      };

      if (type === "image") {
        return (
          <FastImage
            key={id}
            source={{ uri: value }}
            style={commonStyle}
            resizeMode={FastImage.resizeMode.cover}
          />
        );
      }

      if (type === "text") {
        let displayText = text;

        // Replace default values with dynamic data
        if (id === "name") {
          displayText = item?.alias_nn || text;
        } else if (id === "email") {
          displayText = item?.email || text;
        } else if (id === "phone") {
          displayText = item?.phone_number || text;
        }

        return (
          <Text key={id} style={commonStyle}>
            {displayText}
          </Text>
        );
      }

      return null;
    });
  };

  const getElementStyleById = (id: string, item: any) => {
    let template = item?.template_preference?.selected_template_fk;
    const element = template?.template_data?.elements?.find(
      (el: any) => el.id === id
    );
    if (!element || !cardSize.width || !cardSize.height) return {};

    const scale = Math.min(
      cardSize.width / TEMPLATE_WIDTH,
      cardSize.height / TEMPLATE_HEIGHT
    );

    return {
      position: "absolute",
      left: element.position?.x * scale + 15,
      top: element.position?.y * scale,
      width: element.styles?.width ? element.styles.width * scale : undefined,
      height: element.styles?.height
        ? element.styles.height * scale
        : undefined,
      borderRadius: element.styles?.borderRadius
        ? element.styles.borderRadius * scale
        : undefined,
      fontSize: element.styles?.fontSize
        ? element.styles.fontSize * scale
        : undefined,
      color: element.styles?.color,
      fontWeight: element.styles?.fontWeight,
      fontFamily: element.styles?.fontFamily,
      textAlign: element.styles?.textAlign,
    };
  };

  /**
   * API methods implementations
   */
  const getSavedProfileList = async () => {
    setIsLoading(true);
    await apiService
      .get({
        endPoint: `${Configuration.BaseURL}${Configuration.EndPoints.GetSavedProfileList}`,
        withCredentials: true,
      })
      .then((response) => {
        setIsLoading(false);
        if (response?.status == 200) {
          setProfileList(response?.data?.data);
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

  const handleProfileUnSave = async (profile_id: any) => {
    await apiService
      .post({
        endPoint: `${Configuration.BaseURL}${Configuration.EndPoints.UnSaveProfile}`,
        withCredentials: true,
        payload: { profile_id: profile_id?.profile_id },
      })
      .then((response) => {
        setIsUnsaveConfirmation(false);
        if (response?.status == 200) {
          Toast.show({
            description: t("Texts.ToastMessage.ProfileUnsave"),
            duration: 1000,
          });
          getSavedProfileList();
        }
      })
      .catch((error) => {
        setIsUnsaveConfirmation(false);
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
   * Handles toggling the like/unlike state of a profile.
   *
   * @param selectedId - The profile ID to like/unlike.
   * @param isCurrentlyLiked - Whether the profile is already liked.
   */
  const toggleProfileLike = async (
    selectedId: string,
    isCurrentlyLiked: boolean
  ) => {
    try {
      if (isCurrentlyLiked) {
        const response = await apiService.delete({
          endPoint: `${Configuration.BaseURL}${Configuration.EndPoints.ProfileLikes}${activeProfile?.profile_id}/${selectedId}/`,
          withCredentials: true,
          payload: {
            base_profile_fk: activeProfile?.profile_id,
            other_profile_fk: selectedId,
          },
        });

        if (response.status === 200) {
          setProfileList((prevProfiles: any) =>
            prevProfiles.map((profile: any) =>
              profile?.profile_id === selectedId
                ? {
                  ...profile,
                  liked: false,
                  likes_count: Math.max((profile?.likes_count || 0) - 1, 0),
                }
                : profile
            )
          );
        }
      } else {
        const response = await apiService.post({
          endPoint: `${Configuration.BaseURL}${Configuration.EndPoints.ProfileLikes}`,
          withCredentials: true,
          payload: {
            base_profile_fk: activeProfile?.profile_id,
            other_profile_fk: selectedId,
          },
        });

        if (response.status === 201) {
          setProfileList((prevProfiles: any) =>
            prevProfiles.map((profile: any) =>
              profile?.profile_id === selectedId
                ? {
                  ...profile,
                  liked: true,
                  likes_count: (profile?.likes_count || 0) + 1,
                }
                : profile
            )
          );
        }
      }
    } catch (error: any) {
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
    }
  };

  /**
   * UI methods implementations
   */
  const emptyComponent = () => {
    if (isLoading) {
      return <ProfileCardSkeleton />;
    } else {
      return (
        <VStack flex={1} justifyContent={"center"}>
          <Center>
            <Text1 style={styles.emptyLabel}>
              {t("Texts.SavedProfiles.NoProfiles")}
            </Text1>
          </Center>
        </VStack>
      );
    }
  };

  const renderCustomProfileHeader = (item: any) => (
    <View>
      <View>
        {item?.Profile_Verification?.is_corporate_ind &&
          item?.company_logo &&
          cardSize.width > 0 && (
            <TouchableOpacity
              onPress={() => handleImagePress(item?.company_logo, "company")}
            >
              <FastImage
                source={{ uri: item?.company_logo }}
                style={getElementStyleById("companyLogo", item)}
                resizeMode={FastImage.resizeMode.cover}
              />
            </TouchableOpacity>
          )}
      </View>

      <View>
        <View>
          {
            item?.image && cardSize.width > 0 && cardSize.height > 0 && (
              <TouchableOpacity
                onPress={() => handleImagePress(item?.image, "user")}
              >
                <FastImage
                  source={{ uri: item?.image }}
                  style={getElementStyleById("profileImage", item)}
                  resizeMode={FastImage.resizeMode.cover}
                />
              </TouchableOpacity>
            )
            // : (
            //   <UserIcon
            //     width={normalize(42)}
            //     height={normalize(42)}
            //     style={getElementStyleById("profileImage", item)}
            //   />
            // )
          }
        </View>
        <View
          style={
            item?.designation
              ? styles.profileTextContainer
              : styles.profileNameContainer
          }
        >
          {/* {renderAlias()} */}
          {item?.designation && (
            <Text
              style={styles.userDesignation}
              numberOfLines={1}
              ellipsizeMode="tail"
            >
              {item?.designation}
            </Text>
          )}
          {/* {(item?.designation || item?.alias_nn) && (
              <View style={styles.lineDivider} />
            )} */}
        </View>
      </View>
    </View>
  );

  const renderProfileHeader = (item: any) => (
    <View style={styles.profileHeader}>
      <View style={styles.profileImageContainer}>
        {item?.image ? (
          <TouchableOpacity
            onPress={() => handleImagePress(item?.image, "user")}
          >
            <FastImage
              source={{ uri: item?.image }}
              style={styles.cardImage}
              resizeMode={FastImage.resizeMode.cover}
            />
          </TouchableOpacity>
        ) : (
          <UserIcon
            width={normalize(42)}
            height={normalize(42)}
            style={styles.userIcon}
          />
        )}
      </View>
      <View style={styles.companyLogoContainer}>
        {item?.Profile_Verification?.is_corporate_ind &&
          item?.company_logo !== null && (
            <TouchableOpacity
              onPress={() => handleImagePress(item?.company_logo, "company")}
            >
              <FastImage
                source={{ uri: item?.company_logo }}
                style={styles.companyImage}
                resizeMode={FastImage.resizeMode.contain}
              />
            </TouchableOpacity>
          )}
      </View>

      <View style={styles.profileInfoContainer}>
        <View
          style={
            item?.designation !== null &&
              item?.designation !== "" &&
              item?.designation
              ? styles.profileTextContainer
              : styles.profileNameContainer
          }
        >
          {item?.alias_nn?.includes(" ") ? (
            <Text
              numberOfLines={1}
              ellipsizeMode="tail"
              style={styles.firstName}
            >
              {item?.alias_nn?.split(" ")[0]}{" "}
              <Text style={styles.lastName}>
                {item?.alias_nn?.split(" ")[1]}
              </Text>
            </Text>
          ) : (
            <Text style={styles.firstName}>{item?.alias_nn}</Text>
          )}
          {item?.designation !== "" &&
            item?.designation !== null &&
            item?.designation && (
              <Text
                style={styles.userDesignation}
                numberOfLines={1}
                ellipsizeMode="tail"
              >
                {item?.designation}
              </Text>
            )}
          {(item?.designation || item?.alias_nn) && (
            <View style={styles.lineDivider} />
          )}
        </View>
      </View>
    </View>
  );

  const renderContactInfo = (item: any) => (
    <View style={styles.phoneContainer}>
      {item?.company_name !== null &&
        item?.company_name !== "" &&
        item?.company_name && (
          <View style={styles.phoneRow}>
            <BriefCase style={selectedLanguage == "ar" && styles.margin} />
            <Text
              style={{ ...styles.userRole, width: "72%" }}
              numberOfLines={1}
              ellipsizeMode="tail"
            >
              {item?.company_name}
            </Text>
          </View>
        )}
      {item?.phone_number !== null &&
        item?.phone_number !== "" &&
        item?.phone_number && (
          <View
            style={
              (item?.company_name == "" || item.company_name == null) &&
                (item?.email == "" || item?.email == null)
                ? styles.phoneRow
                : styles.contactRow
            }
          >
            <Email style={selectedLanguage == "ar" && styles.margin} />
            <Text style={styles.userRole}>{item?.phone_number}</Text>
          </View>
        )}
      {item?.email !== "" && item?.email !== null && item?.email && (
        <View
          style={
            (item?.company_name == "" || item.company_name == null) &&
              (item?.phone_number == "" || item?.phone_number == null)
              ? styles.phoneRow
              : styles.contactRow
          }
        >
          <Phone style={selectedLanguage == "ar" && styles.margin} />
          <Text
            style={{ ...styles.userRole, width: "72%" }}
            numberOfLines={1}
            ellipsizeMode="tail"
          >
            {item?.email}
          </Text>
        </View>
      )}
    </View>
  );

  const renderCardfooter = (item: any) => (
    <View style={styles.footer}>
      <View style={styles.headerLeft}>
        <TouchableOpacity
          style={styles.row}
          onPress={() => toggleProfileLike(item?.profile_id, item?.liked)}
        >
          {item?.liked ? (
            <HeartFill style={[styles.heartIcon]} />
          ) : (
            <Heart style={[styles.heartIcon]} />
          )}
          <Text style={styles.count}>{item?.likes_count}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => {
            navigation.navigate(SCREEN_NAMES.viewProfile, {
              ProfileID: item?.antro_id,
              id: item?.profile_id,
              comingFrom: "view",
            });
          }}
          style={styles.row}
        >
          <Comment style={[styles.chatIcon]} />
          <Text style={styles.count}>{item?.all_comments_count}</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        onPress={() => {
          setSelectedProfile(item);
          setIsUnsaveConfirmation(true);
        }}
        style={styles.headerRight}
      >
        {item?.saved ? <Save /> : <UnSave />}
      </TouchableOpacity>
    </View>
  );

  const _renderListItems = (item: any, index: any) => {
    const profileTemplate = item?.template_preference?.selected_template_fk;
    if (isLoading) {
      return <ProfileCardSkeleton />;
    } else {
      return (
        <TouchableHighlight
          style={styles.cardContainer}
          onPress={() => {
            navigation.navigate(SCREEN_NAMES.viewProfile, {
              ProfileID: item?.antro_id,
              id: item?.profile_id,
              comingFrom: "view",
            });
          }}
        >
          <View>
            <ImageBackground
              onLayout={handleLayout}
              resizeMode="cover"
              source={{
                uri:
                  profileTemplate?.background_image || t("Texts.Common.Image"),
              }}
              style={styles.imageBackground}
            >
              {profileTemplate ? (
                <>
                  {renderCustomProfileHeader(item)}
                  {renderTemplateElements(item)}
                </>
              ) : (
                <>
                  {renderProfileHeader(item)}
                  {renderContactInfo(item)}
                </>
              )}
            </ImageBackground>
            {renderCardfooter(item)}
          </View>
        </TouchableHighlight>
      );
    }
  };

  const renderUnSaveProfileConfirmation = () => (
    <>
      {isUnsaveConfirmation && (
        <ActionSheet
          isOpen={isUnsaveConfirmation}
          onClose={() => setIsUnsaveConfirmation(false)}
        >
          <View style={styles.logoutModal}>
            <Text style={styles.title}>{`${t(
              "Texts.AddressBook.RemoveProfile"
            )} "${selectedProfile?.name_nn}" ${t(
              "Texts.SavedProfiles.RemoveLabel"
            )}`}</Text>
            <View style={styles.labelView}>
              <TouchableOpacity
                onPress={() => setIsUnsaveConfirmation(false)}
                style={{
                  ...styles.warningBtn,
                  backgroundColor: appColor.white,
                }}
              >
                <Text style={styles.btnLabel}>{t("Texts.SideMenu.No")}</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => {
                  handleProfileUnSave(selectedProfile);
                }}
                style={{ ...styles.warningBtn, backgroundColor: appColor.red }}
              >
                <Text style={{ ...styles.btnLabel, color: appColor.white }}>
                  {t("Texts.SideMenu.Yes")}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </ActionSheet>
      )}
    </>
  );

  return (
    <SafeAreaView style={styles.safeAreaMain}>
      <Header
        showBackArrow
        screenName={t("Texts.SavedProfiles.SavedProfiles")}
        onPressBack={() => navigation.goBack()}
      />
      <FlatList
        contentContainerStyle={styles.containerStyle}
        data={profileList}
        renderItem={({ item, index }: any) => _renderListItems(item, index)}
        keyExtractor={(item, index) => index.toString()}
        ListEmptyComponent={() => emptyComponent()}
        refreshing={refreshing}
        onRefresh={onRefresh}
      />
      {renderUnSaveProfileConfirmation()}
      <Modal
        transparent={true}
        visible={modalVisible}
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalContainer}
          onPress={() => setModalVisible(false)}
        >
          <FastImage
            source={{ uri: image }}
            style={styles.modalImage}
            resizeMode={
              imageType == "user"
                ? FastImage.resizeMode.cover
                : FastImage.resizeMode.contain
            }
          />
        </TouchableOpacity>
      </Modal>
    </SafeAreaView>
  );
};

export default SavedProfile;
