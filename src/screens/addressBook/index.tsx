import React, {
  FunctionComponent,
  useCallback,
  useEffect,
  useState,
} from "react";
import {
  FlatList,
  TouchableOpacity,
  View,
  Text as Text1,
  BackHandler,
  RefreshControl,
  SafeAreaView,
  ImageBackground,
  Modal,
  TouchableHighlight,
} from "react-native";
import { Toast } from "native-base";
import { useSelector } from "react-redux";
import { useFocusEffect } from "@react-navigation/native";
import FastImage from "react-native-fast-image";

//local imports
import styles from "./styles";
import { Text } from "../../components";
import {
  BriefCase,
  Comment,
  Email,
  Heart,
  HeartFill,
  Phone,
  Remove,
  UserIcon,
} from "../../assets/svg";
import { Config as Configuration } from "../../api/config";
import Header from "../../components/header";
import { SCREEN_NAMES } from "../../constants";
import { apiService } from "../../api/apiservice";
import { AddressBookProps } from "./IAddressbookInterface";
import { handleTokenExpiry } from "../../utils/functions";
import DeleteConfirmationModal from "./components/DeleteConfirmationModal";
import { normalize } from "../../utils/normalize";
import ProfileCardSkeleton from "../../components/skeleton/cardSkeleton";
import { useTranslation } from "react-i18next";
import { selectPermissions } from "../../redux/reducers/permissions";
import { TEMPLATE_HEIGHT, TEMPLATE_WIDTH } from "../../constants/constants";

export const AddressBook: FunctionComponent<AddressBookProps> = ({
  navigation,
  route,
}) => {
  const { t } = useTranslation();
  const { selectedLanguage } = useSelector(selectPermissions);
  const [profileList, setProfileList] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [isDeleteConfirmation, setIsDeleteConfirmation] = useState(false);
  const [selectedProfile, setSelectedProfile] = useState<any | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [image, setImage] = useState("");
  const [imageType, setImageType] = useState("");
  const { activeProfile } = useSelector((state: any) => state.login);
  const [cardSize, setCardSize] = useState({ width: 0, height: 0 });

  useFocusEffect(
    useCallback(() => {
      fetchAddressBookDetails();
    }, [])
  );

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchAddressBookDetails();
  }, []);

  useEffect(() => {
    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      () => {
        navigation.goBack();
        return true;
      }
    );
    return () => backHandler.remove();
  }, [navigation]);

  const handleImagePress = (uri: any, type: any) => {
    setModalVisible(true);
    setImageType(type);
    setImage(uri);
  };

  const filterUniqueProfiles = (profiles: any) => {
    const profileMap = new Map();
    profiles.forEach((profile: any) => {
      profileMap.set(profile?.linked_profile?.profile_id, profile);
    });
    return Array.from(profileMap.values());
  };

  const handleApiError = (error: any) => {
    setRefreshing(false);
    setIsLoading(false);
    const { status, data } = error?.response || {};
    if (status === 401) handleTokenExpiry(navigation);
    else
      Toast.show({
        description: JSON.stringify(
          data?.message || t("Texts.Common.ErrorMessage")
        ),
      });
  };

  const fetchAddressBookDetails = async () => {
    setIsLoading(true);
    try {
      const response = await apiService.get({
        endPoint: `${Configuration.BaseURL}${Configuration.EndPoints.AddressBook}${activeProfile?.profile_id}/`,
        withCredentials: true,
      });
      setIsLoading(false);
      setRefreshing(false);
      if (response?.status === 200) {
        const uniqueProfiles = filterUniqueProfiles(response?.data?.data);
        setProfileList(uniqueProfiles);
      }
    } catch (error) {
      handleApiError(error);
    }
  };

  const handleProfileLike = async (selectedId: any, isLike: boolean) => {
    const method = isLike ? "post" : "delete";
    const endPoint = isLike
      ? `${Configuration.BaseURL}${Configuration.EndPoints.ProfileLikes}`
      : `${Configuration.BaseURL}${Configuration.EndPoints.ProfileLikes}${activeProfile?.profile_id}/${selectedId}/`;

    try {
      const response = await apiService[method]({
        endPoint,
        withCredentials: true,
        payload: {
          base_profile_fk: activeProfile?.profile_id,
          other_profile_fk: selectedId,
        },
      });
      if (response?.status === (isLike ? 201 : 200)) {
        setProfileList((prevProfiles: any) => {
          return prevProfiles.map((profile: any) => {
            if (profile?.linked_profile?.profile_id === selectedId) {
              return {
                ...profile,
                linked_profile: {
                  ...profile.linked_profile,
                  liked: isLike,
                  likes_count: isLike
                    ? profile.linked_profile?.likes_count + 1
                    : Math.max(
                        (profile.linked_profile?.likes_count || 0) - 1,
                        0
                      ),
                },
              };
            }
            return profile;
          });
        });
      }
    } catch (error) {
      handleApiError(error);
    }
  };

  const handleRemoveUser = async () => {
    setIsLoading(true);
    try {
      const response = await apiService.post({
        endPoint: `${Configuration.BaseURL}${Configuration.EndPoints.RemoveFromAddressBook}`,
        withCredentials: true,
        payload: {
          profile_id: activeProfile?.profile_id,
          linked_profile_id: selectedProfile?.linked_profile?.profile_id,
        },
      });
      setIsLoading(false);
      setIsDeleteConfirmation(false);
      if (response.status === 200) {
        fetchAddressBookDetails();
        Toast.show({
          description: "Profile removed from address book",
          duration: 2000,
        });
      }
    } catch (error) {
      setIsDeleteConfirmation(false);
      handleApiError(error);
    }
  };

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
   * UI Methods implementation
   */
  const emptyComponent = () => {
    if (isLoading) {
      return <ProfileCardSkeleton />;
    } else {
      return (
        <View style={styles.emptyView}>
          <Text1 style={styles.emptyLabel}>
            {t("Texts.AddressBook.EmptyBook")}
          </Text1>
        </View>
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
        </View>
      </View>
    </View>
  );

  const renderProfileHeader = (linked_profile: any) => (
    <View style={styles.profileHeader}>
      <View style={styles.companyLogoContainer}>
        {linked_profile?.Profile_Verification?.is_corporate_ind &&
          linked_profile?.company_logo !== null && (
            <TouchableOpacity
              onPress={() =>
                handleImagePress(linked_profile?.company_logo, "company")
              }
            >
              <FastImage
                source={{ uri: linked_profile?.company_logo }}
                style={styles.companyImage}
                resizeMode={FastImage.resizeMode.contain}
              />
            </TouchableOpacity>
          )}
      </View>
      <View style={styles.profileImageContainer}>
        {linked_profile?.image ? (
          <TouchableOpacity
            onPress={() => handleImagePress(linked_profile?.image, "user")}
          >
            <FastImage
              source={{ uri: linked_profile?.image }}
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

      <View style={styles.profileInfoContainer}>
        <View
          style={
            linked_profile?.designation !== null &&
            linked_profile?.designation !== "" &&
            linked_profile?.designation
              ? styles.profileTextContainer
              : styles.profileNameContainer
          }
        >
          {renderAlias(linked_profile)}
          {linked_profile?.designation !== "" &&
            linked_profile?.designation !== null &&
            linked_profile?.designation && (
              <Text
                style={styles.userDesignation}
                numberOfLines={1}
                ellipsizeMode="tail"
              >
                {linked_profile?.designation}
              </Text>
            )}
          <View style={styles.lineDivider} />
        </View>
      </View>
    </View>
  );

  const renderContactInfo = (linked_profile: any) => (
    <View style={styles.phoneContainer}>
      {linked_profile?.company_name !== null &&
        linked_profile?.company_name !== "" &&
        linked_profile?.company_name && (
          <View style={styles.phoneRow}>
            <BriefCase style={selectedLanguage == "ar" && styles.margin} />
            <Text
              style={{
                ...styles.userRole,
                width: "72%",
              }}
              numberOfLines={1}
              ellipsizeMode="tail"
            >
              {linked_profile?.company_name}
            </Text>
          </View>
        )}

      {linked_profile?.phone_number !== null &&
        linked_profile?.phone_number !== "" &&
        linked_profile?.phone_number && (
          <View
            style={
              (linked_profile?.company_name == "" ||
                linked_profile.company_name == null) &&
              (linked_profile?.email == "" || linked_profile?.email == null)
                ? styles.phoneRow
                : styles.contactRow
            }
          >
            <Email style={selectedLanguage == "ar" && styles.margin} />
            <Text style={styles.userRole}>{linked_profile?.phone_number}</Text>
          </View>
        )}
      {linked_profile?.email !== "" &&
        linked_profile?.email !== null &&
        linked_profile?.email && (
          <View
            style={
              (linked_profile?.company_name == "" ||
                linked_profile.company_name == null) &&
              (linked_profile?.phone_number == "" ||
                linked_profile?.phone_number == null)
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
              {linked_profile?.email}
            </Text>
          </View>
        )}
    </View>
  );

  const renderFooter = (linked_profile: any, item: any) => (
    <View style={styles.footer}>
      <View style={styles.headerLeft}>
        <TouchableOpacity
          onPress={() => {
            handleProfileLike(
              linked_profile?.profile_id,
              !linked_profile?.liked
            );
          }}
          style={styles.row}
        >
          {linked_profile?.liked ? (
            <HeartFill style={styles.heartIcon} />
          ) : (
            <Heart style={styles.heartIcon} />
          )}
          <Text style={styles.count}>{linked_profile?.likes_count}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => {
            navigation.navigate(SCREEN_NAMES.viewProfile, {
              ProfileID: linked_profile?.antro_id,
              id: linked_profile?.profile_id,
              comingFrom: "view",
            });
          }}
          style={styles.row}
        >
          <Comment style={styles.chatIcon} />
          <Text style={styles.count}>{linked_profile?.all_comments_count}</Text>
        </TouchableOpacity>
      </View>
      <View style={styles.headerRight}>
        <TouchableOpacity
          onPress={() => {
            setSelectedProfile(item);
            setIsDeleteConfirmation(true);
          }}
          style={styles.addressItem}
        >
          <Remove />
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderProfileItem = ({ item }: any) => {
    if (isLoading) {
      return <ProfileCardSkeleton />;
    } else {
      const { linked_profile } = item;
      const profileTemplate =
        linked_profile?.template_preference?.selected_template_fk;
      return (
        <TouchableHighlight
          style={styles.cardContainer}
          onPress={() => {
            navigation.navigate(SCREEN_NAMES.viewProfile, {
              ProfileID: linked_profile?.antro_id,
              id: linked_profile?.profile_id,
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
                  {renderCustomProfileHeader(linked_profile)}
                  {renderTemplateElements(linked_profile)}
                </>
              ) : (
                <>
                  {renderProfileHeader(linked_profile)}
                  {renderContactInfo(linked_profile)}
                </>
              )}
            </ImageBackground>
            {renderFooter(linked_profile, item)}
          </View>
        </TouchableHighlight>
      );
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Header
        showBackArrow
        screenName={t("Texts.AddressBook.AddressBook")}
        onPressBack={() => navigation.goBack()}
      />
      <FlatList
        contentContainerStyle={styles.flatlistContainer}
        data={profileList}
        renderItem={(item) => renderProfileItem(item)}
        keyExtractor={(item) => item?.linked_profile?.profile_id.toString()}
        ListEmptyComponent={() => emptyComponent()}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      />
      <DeleteConfirmationModal
        isVisible={isDeleteConfirmation}
        profileName={selectedProfile?.linked_profile?.name_nn}
        onClose={() => setIsDeleteConfirmation(false)}
        onConfirm={handleRemoveUser}
      />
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

export default AddressBook;
