import React, {
  FunctionComponent,
  useCallback,
  useEffect,
  useState,
} from "react";
import {
  FlatList,
  Image,
  Modal,
  SafeAreaView,
  TouchableOpacity,
  View,
} from "react-native";
import { Toast } from "native-base";
import { useSelector } from "react-redux";
import FastImage from "react-native-fast-image";
import Icon from "react-native-vector-icons/Ionicons";
import { useTranslation } from "react-i18next";
import Geolocation from "@react-native-community/geolocation";
import LinearGradient from "react-native-linear-gradient";

//local imports
import styles from "./styles";
import { Text, TextInput } from "../../components";
import { appColor } from "../../constants/colors";
import { Config as Configuration } from "../../api/config";
import Header from "../../components/header";
import FooterNavbar from "../../components/footer-navbar";
import { apiService } from "../../api/apiservice";
import { handleTokenExpiry } from "../../utils/functions";
import ProfileCardSkeleton from "../../components/skeleton/cardSkeleton";
import SearchListItem from "../search/Components/SearchListItem";
import { WINDOW_WIDTH, normalize } from "../../utils/normalize";
import { AscSort, DescSort, SearchIcon } from "../../assets/svg";
import { searchFilters } from "../../constants/constants";

export const SimilarProfiles: FunctionComponent<any> = ({ navigation }) => {
  const { t } = useTranslation();
  const getTabItems = searchFilters(t);
  const [isLoading, setIsLoading] = useState(false);
  const { activeProfile } = useSelector((state: any) => state.login);
  const [externalProfiles, setExternalProfiles] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [image, setImage] = useState("");
  const [imageType, setImageType] = useState("");
  const [searchInputValue, setSearchInputValue] = useState("");
  const [selectedItem, setSelectedItem] = useState(1);
  const [selectedType, setSelectedType] = useState("asc");
  const [currentLocation, setCurrentLocation] = useState({
    latitude: "",
    longitude: "",
  });

  const onRefresh = useCallback(() => {
    if (searchInputValue?.length > 2) {
      setRefreshing(true);
      getSearchResults(searchInputValue);
    } else {
      setRefreshing(true);
      getSimiarProfiles();
    }
  }, [searchInputValue]);

  useEffect(() => {
    getSimiarProfiles();
  }, []);
  useEffect(() => {
    if (searchInputValue?.length > 2) {
      getSearchResults(searchInputValue);
    }
  }, [selectedItem]);
  useEffect(() => {
    Geolocation.getCurrentPosition((position) => {
      const currentLongitude = JSON.stringify(position.coords.longitude);
      const currentLatitude = JSON.stringify(position.coords.latitude);
      setCurrentLocation({
        latitude: currentLatitude,
        longitude: currentLongitude,
      });
    });
  }, []);
  const handleImagePress = (uri: any, type: any) => {
    setModalVisible(true);
    setImageType(type);
    setImage(uri);
  };
  const handleChange = async (text: string) => {
    const regex = /[^\w\s/-]/g;
    const resultString = text.replace(regex, "");
    setSearchInputValue(resultString);

    if (resultString?.length > 2) {
      getSearchResults(resultString);
    } else {
      getSimiarProfiles();
    }
  };
  const handleClearSearch = () => {
    setSearchInputValue("");
    getSimiarProfiles();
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
  const renderSearchIcon = () => {
    return (
      searchInputValue?.length == 0 && <SearchIcon style={styles.searchIcon} />
    );
  };
  const renderFilterItem = ({ item }: any) => {
    const isSelected = selectedItem === item?.id;
    return isSelected ? (
      <LinearGradient
        colors={appColor?.gradientBtnColors}
        style={styles.filterButton}
        start={{ x: 1, y: 0.5 }}
        end={{ x: 0, y: 0.5 }}
      >
        <TouchableOpacity
          onPress={() => {
            setSelectedItem(item?.id);
          }}
        >
          <Text style={styles.filterText}>{item?.label}</Text>
        </TouchableOpacity>
      </LinearGradient>
    ) : (
      <TouchableOpacity
        activeOpacity={0.5}
        onPress={() => {
          setSelectedItem(item?.id);
        }}
        style={[styles.filterButton, , styles.filterBackground]}
      >
        <Text style={[styles.filterText, styles.filterTextColor]}>
          {item?.label}
        </Text>
      </TouchableOpacity>
    );
  };
  const toggleSortType = () => {
    setSelectedType((prev) => (prev === "asc" ? "desc" : "asc"));
    getSearchResults(searchInputValue);
  };

  /**
   * API calls methods
   */
  const getSimiarProfiles = async () => {
    setIsLoading(true);
    await apiService
      .get({
        endPoint: `${Configuration.BaseURL}${Configuration.EndPoints.SimilarProfiles}${activeProfile?.profile_id}/`,
        withCredentials: true,
      })
      .then((response: any) => {
        setIsLoading(false);
        setRefreshing(false);
        if (response?.status === 200) {
          const filteredProfiles = response?.data?.data?.filter(
            (profile: any) => profile.email !== "admin@antrocorp.com"
          );
          setExternalProfiles(filteredProfiles);
        }
      })
      .catch((error) => {
        setRefreshing(false);
        setIsLoading(false);
        if (error?.response?.status == 401) {
          handleTokenExpiry();
        } else if (error?.response?.status == 400) {
          Toast.show({
            description: JSON.stringify(error?.response?.data?.errors),
          });
        } else {
          Toast.show({
            description: t("Texts.Common.ErrorMessage"),
          });
        }
      });
  };
  const getSearchResults = async (searchInputValue: string) => {
    setIsLoading(true);
    let payload = {
      search_keyword: searchInputValue,
      // type: selectedItem == 1 ? "global" : "designation",
      type: "global",
      sort_order: selectedType,
      location: {
        latitude: currentLocation?.latitude,
        longitude: currentLocation?.longitude,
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
        setRefreshing(false);
        if (response?.status == 200) {
          setExternalProfiles(response?.data?.data);
        }
      })
      .catch((error) => {
        setIsLoading(false);
        setRefreshing(false);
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
  const postProfileLike = async (selectedId: any) => {
    await apiService
      .post({
        endPoint: `${Configuration.BaseURL}${Configuration.EndPoints.ProfileLikes}`,
        withCredentials: true,
        payload: {
          base_profile_fk: activeProfile?.profile_id,
          other_profile_fk: selectedId,
        },
      })
      .then((response: any) => {
        if (response.status === 201) {
          setExternalProfiles((prevProfiles: any) => {
            return prevProfiles.map((profile: any) => {
              if (profile?.profile_id === selectedId) {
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
      .catch((error) => {
        if (error?.response?.status == 401) {
          handleTokenExpiry();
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
          setExternalProfiles((prevProfiles: any) => {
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
      .catch((error) => {
        if (error?.response?.status == 401) {
          handleTokenExpiry();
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
          setExternalProfiles((prevProfiles: any) => {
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
          handleTokenExpiry();
        } else if (error?.response?.status == 400) {
          Toast.show({
            description: JSON.stringify(error?.response?.data?.errors),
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
          setExternalProfiles((prevProfiles: any) => {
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
          handleTokenExpiry();
        } else if (error?.response?.status == 400) {
          Toast.show({
            description: JSON.stringify(error?.response?.data?.errors),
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

  const emptyComponent = () => {
    if (isLoading) {
      return <ProfileCardSkeleton />;
    } else {
      if (searchInputValue?.length > 2) {
        return (
          <View style={styles.emptyViewSearch}>
            <Image
              source={require("../../assets/images/empty_explore.png")}
              style={styles.emptyImage}
            />
            <Text style={styles.emptyLabel}>
              {searchInputValue &&
                t("Texts.SimilarProfiles.NoResultsDescription")}
            </Text>
          </View>
        );
      } else {
        return (
          <View style={styles.emptyView}>
            <Image
              source={require("../../assets/images/empty_explore.png")}
              style={styles.emptyImage}
            />
            <Text
              color={appColor.black}
              fontSize={"14"}
              fontWeight={"medium"}
              textAlign={"center"}
            >
              {t("Texts.SimilarProfiles.EmptyProfiles")}
            </Text>
          </View>
        );
      }
    }
  };
  const _renderSimilarProfilesItem = (item: any) => {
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

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.flexContainer}>
        <Header
          screenName={t("Texts.SimilarProfiles.ScreenName")}
          style={styles.header}
        />
        <View style={styles.inputView}>
          <TextInput
            type={"text"}
            height={normalize(50)}
            width={
              searchInputValue?.length > 2
                ? WINDOW_WIDTH / 1.25
                : WINDOW_WIDTH / 1.09
            }
            alignSelf={"flex-start"}
            borderRadius={18}
            placeholder={t("Texts.Home.Search")}
            onChangeText={handleChange}
            value={searchInputValue}
            InputRightElement={renderCloseIcon()}
            InputLeftElement={renderSearchIcon()}
            backgroundColor={appColor.white}
          />
          {searchInputValue?.length > 2 && (
            <TouchableOpacity onPress={toggleSortType}>
              {selectedType == "asc" ? (
                <AscSort style={styles.filterIcon} />
              ) : (
                <DescSort style={styles.filterIcon} />
              )}
            </TouchableOpacity>
          )}
        </View>
        {/* {searchInputValue?.length > 2 && (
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
        )} */}
        <FlatList
          onRefresh={onRefresh}
          refreshing={refreshing}
          contentContainerStyle={styles.listContainer}
          data={externalProfiles}
          renderItem={({ item }: any) => _renderSimilarProfilesItem(item)}
          keyExtractor={(item, index) => index.toString()}
          ListEmptyComponent={() => emptyComponent()}
          style={styles.listStyle}
        />
      </View>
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
      <FooterNavbar />
    </SafeAreaView>
  );
};

export default SimilarProfiles;
