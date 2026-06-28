import React, { useEffect, useState, FunctionComponent } from "react";
import {
  Alert,
  PermissionsAndroid,
  Platform,
  TouchableOpacity,
  View,
  FlatList,
  Modal,
  Linking,
} from "react-native";
import {
  Divider,
  Toast,
  VStack,
  Center,
  HStack,
  Button,
  Box,
  Slider,
} from "native-base";
import LinearGradient from "react-native-linear-gradient";
import { useSelector } from "react-redux";
import Icon from "react-native-vector-icons/Ionicons";
import { Dropdown } from "react-native-element-dropdown";
import Geolocation from "@react-native-community/geolocation";
import FastImage from "react-native-fast-image";

// Local imports
import { ActionSheet, Text, TextInput } from "../../components";
import FooterNavbar from "../../components/footer-navbar";
import { appColor } from "../../constants/colors";
import { WINDOW_WIDTH, normalize } from "../../utils/normalize";
import { Config as Configuration } from "../../api/config";
import { handleTokenExpiry } from "../../utils/functions";
import { apiService } from "../../api/apiservice";
import { styles } from "./styles";
import { searchDropdownItems, searchFilters } from "../../constants/constants";
import ProfileCardSkeleton from "../../components/skeleton/cardSkeleton";
import SearchListItem from "./Components/SearchListItem";
import { useTranslation } from "react-i18next";

const SearchScreen: FunctionComponent<any> = ({ navigation }) => {
  const { t } = useTranslation();
  const { activeProfile } = useSelector((state: any) => state.login);
  const getTabItems = searchFilters(t);
  const [isOpen, setIsOpen] = useState(false);
  const [searchResults, setSearchResults] = useState<any>([]);
  const [searchInputValue, setSearchInputValue] = useState("");
  const [radiusValue, setRadiusValue] = useState(5);
  const [currentLongitude, setCurrentLongitude] = useState("-73.181669");
  const [currentLatitude, setCurrentLatitude] = useState("-10.33380");
  const [locationStatus, setLocationStatus] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [selectedItem, setSelectedItem] = useState("global");
  const [selectedType, setSelectedType] = useState("designation");
  const [isDropdownOpen, setDropdownOpen] = useState(false);
  const [isDropdownFocused, setIsDropdownFocused] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [image, setImage] = useState("");
  const [imageType, setImageType] = useState("");

  useEffect(() => {
    requestLocationPermission();
  }, []);

  useEffect(() => {
    if (searchInputValue?.length > 2) {
      getSearchResults(searchInputValue);
    }
  }, [selectedItem]);

  const handleChange = async (text: string) => {
    const regex = /[^\w\s/-]/g;
    const resultString = text.replace(regex, "");
    setSearchInputValue(resultString);

    if (resultString.length > 2) {
      getSearchResults(resultString);
    } else {
      setSearchResults([]);
    }
  };

  const handleByRadius = () => {
    setIsOpen(true);
  };

  const handleRadiusClear = () => {
    setIsOpen(false);
    setRadiusValue(5);
  };

  const handleApplyRadius = () => {
    setIsOpen(false);
  };

  const requestLocationPermission = async () => {
    try {
      if (Platform.OS === "ios") {
        // Use a function to pass the authorization type
        Geolocation.requestAuthorization();
        // Proceed to get the location after requesting authorization
        getOneTimeLocation();
        subscribeLocationLocation();
      } else {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
          {
            title: "Location Access Required",
            message: "This App needs to Access your location",
          }
        );

        if (granted === PermissionsAndroid.RESULTS.GRANTED) {
          getOneTimeLocation();
          subscribeLocationLocation();
        } else if (granted === PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN) {
          Alert.alert(
            "Permission Denied",
            "Location permission is permanently denied. Please enable it from settings.",
            [
              { text: "Cancel", style: "cancel" },
              { text: "Open Settings", onPress: () => Linking.openSettings() },
            ]
          );
        } else {
          console.log("Location permission denied");
        }
      }
    } catch (error) {
      console.error("Error requesting location permission:", error);
    }
  };

  const getOneTimeLocation = () => {
    Geolocation.getCurrentPosition(
      (position) => {
        const currentLongitude = JSON.stringify(position?.coords?.longitude);
        const currentLatitude = JSON.stringify(position?.coords?.latitude);
      },
      (error) => {
        console.error("Error getting location:", error.message);
        Alert.alert("Location Error", error.message);
      },
      {
        enableHighAccuracy: true,
        timeout: 60000,
        maximumAge: 10000,
      }
    );
  };

  const subscribeLocationLocation = () => {
    Geolocation.watchPosition(
      (position) => {
        const currentLongitude = JSON.stringify(position?.coords?.longitude);
        const currentLatitude = JSON.stringify(position?.coords?.latitude);
      },
      (error) => {
        console.error("Error watching location:", error?.message);
      },
      {
        enableHighAccuracy: true,
        maximumAge: 1000,
      }
    );
  };

  const handleClearSearch = () => {
    setSearchInputValue("");
    setSearchResults([]);
  };
  const handleImagePress = (uri: any, type: any) => {
    setModalVisible(true);
    setImageType(type);
    setImage(uri);
  };

  /**
   * API method implementation
   */

  const getSearchResults = async (searchInputValue: string) => {
    setIsLoading(true);
    let payload = {
      search_keyword: searchInputValue,
      type: selectedItem,
      sort_by: selectedType,
      location: {
        latitude: currentLatitude?.toString(),
        longitude: currentLongitude?.toString(),
        distance: 1000,
      },
    };
    await apiService
      .post({
        endPoint: `${Configuration.BaseURL}${Configuration.EndPoints.GetSearchResults}`,
        withCredentials: true,
        payload: payload,
      })
      .then((response) => {
        setIsLoading(false);
        if (response?.status == 200) {
          setSearchResults(response?.data?.data);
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

  const handleProfileSave = async (profile_id: number) => {
    await apiService
      .post({
        endPoint: `${Configuration.BaseURL}${Configuration.EndPoints.SaveProfile}`,
        withCredentials: true,
        payload: {
          profile_id,
        },
      })
      .then((response) => {
        if (response?.status == 200) {
          setSearchResults((prevProfiles: any) => {
            return prevProfiles.map((profile: any) => {
              if (profile?.profile_id === profile_id) {
                return {
                  ...profile,
                  saved: true,
                };
              }
              return profile;
            });
          });
          Toast.show({
            description: t("Texts.ToastMessage.ProfileSaveSuccess"),
            duration: 1000,
          });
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

  const handleProfileUnSave = async (profile_id: number) => {
    await apiService
      .post({
        endPoint: `${Configuration.BaseURL}${Configuration.EndPoints.UnSaveProfile}`,
        withCredentials: true,
        payload: {
          profile_id,
        },
      })
      .then((response) => {
        if (response?.status == 200) {
          setSearchResults((prevProfiles: any) => {
            return prevProfiles.map((profile: any) => {
              if (profile?.profile_id === profile_id) {
                return {
                  ...profile,
                  saved: false,
                };
              }
              return profile;
            });
          });
          Toast.show({
            description: t("Texts.ToastMessage.ProfileUnsave"),
            duration: 1000,
          });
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

  const postProfileLike = async (itemId: any) => {
    await apiService
      .post({
        endPoint: `${Configuration.BaseURL}${Configuration.EndPoints.ProfileLikes}`,
        withCredentials: true,
        payload: {
          base_profile_fk: activeProfile?.profile_id,
          other_profile_fk: itemId,
        },
      })
      .then((response: any) => {
        if (response.status === 201) {
          setSearchResults((prevProfiles: any) => {
            return prevProfiles.map((profile: any) => {
              if (profile?.profile_id === itemId) {
                return {
                  ...profile,
                  likes_count: profile?.likes_count + 1,
                  liked: true,
                };
              }
              return profile;
            });
          });
        }
      })
      .catch((error: any) => {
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

  const postProfileUnlike = async (selectedId: any) => {
    await apiService
      .delete({
        endPoint: `${Configuration.BaseURL}${Configuration.EndPoints.ProfileLikes}${activeProfile?.profile_id}/${selectedId}/`,
        withCredentials: true,
        payload: {
          base_profile_fk: activeProfile?.profile_id,
          other_profile_fk: selectedId,
        },
      })
      .then((response: any) => {
        if (response?.status === 200) {
          setSearchResults((prevProfiles: any) => {
            return prevProfiles.map((profile: any) => {
              if (profile?.profile_id === selectedId) {
                return {
                  ...profile,
                  likes_count: Math.max((profile?.likes_count || 0) - 1, 0),
                  liked: false,
                };
              }
              return profile;
            });
          });
        }
      })
      .catch((error: any) => {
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
   * UI method implementation
   */
  const _renderSearchItems = (item?: any) => {
    if (isLoading) {
      return <ProfileCardSkeleton />;
    } else {
      return (
        <SearchListItem
          navigation={navigation}
          item={item}
          handleImagePress={(uri, type) => handleImagePress(uri, type)}
          handleProfileLikesAction={() => {
            if (item?.liked) {
              postProfileUnlike(item?.profile_id);
            } else {
              postProfileLike(item?.profile_id);
            }
          }}
          handleProfileSaveAction={() => {
            item?.saved
              ? handleProfileUnSave(item?.profile_id)
              : handleProfileSave(item?.profile_id);
          }}
        />
      );
    }
  };

  const renderSearchResults = () => {
    return (
      <FlatList
        data={searchResults}
        extraData={searchResults}
        renderItem={({ item }: any) => _renderSearchItems(item)}
        keyExtractor={(item, index) => String(`${item?.id}-${index}`)}
        ListEmptyComponent={renderNoResults}
        showsVerticalScrollIndicator={false}
        style={styles.listStyle}
        contentContainerStyle={{ flexGrow: 1 }}
      />
    );
  };

  const renderNoResults = () => {
    if (isLoading) {
      return <ProfileCardSkeleton />;
    } else {
      return (
        <View style={styles.emptyView}>
          <Text style={styles.emptyLabelBold}>
            {searchInputValue && t("Texts.Search.NotFound")}
          </Text>
          <Text style={styles.emptyLabel}>
            {searchInputValue && t("Texts.Search.NoResultsDescription")}
            {!searchInputValue && t("Texts.Search.SearchKeywordsDefault")}
          </Text>
        </View>
      );
    }
  };

  const renderBottomsheet = () => {
    return (
      <ActionSheet isOpen={isOpen} onClose={() => setIsOpen(false)}>
        <VStack>
          <Center>
            <Text
              fontSize={"20"}
              lineHeight={"24"}
              fontWeight={"semibold"}
              m={"5"}
            >
              {t("Texts.Search.SearchByRadius")}
            </Text>
          </Center>
          <Center px={"5"}>
            <Divider bg={appColor.profileCardBorder} my={"4"} />
          </Center>
          <Text
            fontSize={"18"}
            lineHeight={"24"}
            fontWeight={"semibold"}
            ml={"5"}
            mt={"4"}
          >
            {t("Texts.Search.Distance")}
          </Text>
          <Text
            fontSize={"12"}
            lineHeight={"20"}
            fontWeight={"regular"}
            ml={"5"}
            mb={"4"}
          >
            {t("Texts.Search.DistanceDescription")}
          </Text>
          <Center px={"5"} pt={"5"}>
            <Box w="100%" maxW="500">
              <Box
                left={(radiusValue * (WINDOW_WIDTH - 60)) / 70 - 15}
                backgroundColor={appColor.primary}
                width={50}
                height={30}
                borderRadius={5}
                pt={"1"}
              >
                <Text width={50} textAlign={"center"} color={appColor.white}>
                  {`${Math.floor(radiusValue)}km`}
                </Text>
              </Box>
              <Slider
                minimumValue={1}
                maximumValue={60}
                minimumTrackTintColor={appColor.activeItemBorderColor}
                maximumTrackTintColor={appColor.profileCardBorder}
                onSlidingComplete={(value) => {
                  setRadiusValue(Math.ceil(value));
                }}
                value={radiusValue}
              />
            </Box>
          </Center>
          <HStack>
            <View style={styles.headerLeft}>
              <Text
                fontSize={"12"}
                lineHeight={"24"}
                fontWeight={"regular"}
                color={appColor.greyText}
              >
                1km
              </Text>
            </View>
            <View style={styles.headerRight}>
              <Text
                fontSize={"12"}
                lineHeight={"24"}
                fontWeight={"regular"}
                color={appColor.greyText}
              >
                60km
              </Text>
            </View>
          </HStack>
          <Center px={"5"}>
            <Divider bg={appColor.profileCardBorder} my={"5"} />
          </Center>
          <HStack my={"3"}>
            <Button
              variant="outline"
              bgColor={appColor.buttonOutlineBgColor}
              mx={"3"}
              borderRadius="full"
              width={180}
              height={58}
              borderColor={appColor.buttonOutlineBgColor}
              onPress={handleRadiusClear}
            >
              <Text
                color={appColor.activeItemBorderColor}
                fontSize={"16"}
                lineHeight={"24"}
                fontWeight={"semibold"}
              >
                Clear
              </Text>
            </Button>
            <Button
              color={appColor.activeItemBorderColor}
              mx={"3"}
              borderRadius="full"
              width={180}
              height={58}
              onPress={handleApplyRadius}
            >
              <Text
                color={appColor.white}
                fontSize={"16"}
                lineHeight={"24"}
                fontWeight={"semibold"}
              >
                Apply
              </Text>
            </Button>
          </HStack>
        </VStack>
      </ActionSheet>
    );
  };

  const renderCloseIcon = () => {
    if (searchInputValue !== "") {
      return (
        <TouchableOpacity
          onPress={handleClearSearch}
          activeOpacity={0.95}
          style={styles.closeView}
        >
          <Icon name="close-circle" size={24} color="grey" />
        </TouchableOpacity>
      );
    } else return null;
  };

  const renderFilterItem = ({ item }: any) => {
    const isSelected = selectedItem === item.label;
    return (
      <TouchableOpacity
        style={[
          styles.filterButton,
          {
            backgroundColor: isSelected
              ? appColor?.primary_regular
              : appColor?.white,
          },
        ]}
        activeOpacity={0.5}
        onPress={() => {
          setSelectedItem(item?.label);
          setDropdownOpen(false);
        }}
      >
        <Text style={styles.filterText}>{item?.label}</Text>
      </TouchableOpacity>
    );
  };

  const renderImageModal = () => (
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
  );

  return (
    <LinearGradient
      colors={appColor?.gradientColors}
      style={styles.safeAreaMain}
    >
      <View style={styles.safeAreaMain}>
        <View style={styles.wrapper}>
          <View style={styles.inputView}>
            <TextInput
              type={"text"}
              height={normalize(50)}
              width={WINDOW_WIDTH / 1.09}
              alignSelf={"flex-start"}
              borderRadius={18}
              placeholder={t("Texts.Home.Search")}
              onChangeText={handleChange}
              value={searchInputValue}
              InputRightElement={renderCloseIcon()}
            />
            {/* <TouchableOpacity
              onPress={() => {
                setDropdownOpen(!isDropdownOpen);
              }}
            >
              <Icon
                name="filter-circle-outline"
                size={32}
                color="grey"
                style={styles.filterIcon}
              />
            </TouchableOpacity> */}
          </View>

          <FlatList
            horizontal
            data={getTabItems}
            renderItem={renderFilterItem}
            keyExtractor={(item, index) => String(`${item?.id}-${index}`)}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterList}
            style={styles.tabItems}
            extraData={getTabItems}
          />
          {isDropdownOpen && (
            <View style={[styles.dropdownContainer]}>
              <Dropdown
                data={searchDropdownItems}
                maxHeight={300}
                labelField="label"
                valueField="value"
                placeholder="Select Type"
                placeholderStyle={styles.placeholderStyle}
                itemTextStyle={styles.itemTextStyle}
                value={selectedItem}
                onFocus={() => setIsDropdownFocused(true)}
                onBlur={() => setIsDropdownFocused(false)}
                onChange={(item) => {
                  setSelectedType(item?.label);
                  setDropdownOpen(false);
                  setIsDropdownFocused(false);
                  if (searchInputValue?.length > 2)
                    getSearchResults(searchInputValue);
                }}
                containerStyle={styles.dropdown}
                style={styles.dropdownStyle}
                renderRightIcon={() => (
                  <Icon
                    name={isDropdownFocused ? "chevron-up" : "chevron-down"}
                    size={20}
                    color="#000"
                  />
                )}
              />
            </View>
          )}

          {renderSearchResults()}
          <FooterNavbar />
        </View>

        {renderBottomsheet()}
        {renderImageModal()}
      </View>
    </LinearGradient>
  );
};

export default SearchScreen;
