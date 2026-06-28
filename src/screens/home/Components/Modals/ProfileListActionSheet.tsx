import React, { useState, useEffect } from "react";
import {
  View,
  TouchableOpacity,
  ScrollView,
  FlatList,
  Text as Text1,
} from "react-native";
import LinearGradient from "react-native-linear-gradient";
import SkeletonPlaceholder from "react-native-skeleton-placeholder";
import { ActionSheet, Text } from "../../../../components";
import {
  PlusCircle,
  Close_New,
  TickMark,
  UserIcon,
  Userverified,
} from "../../../../assets/svg";
import styles from "../../style";
import { appColor } from "../../../../constants/colors";
import { normalize } from "../../../../utils/normalize";
import { Profile } from "../../IHomeInterface";
import FastImage from "react-native-fast-image";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import { SCREEN_NAMES } from "../../../../constants";
import { selectPermissions } from "../../../../redux/reducers/permissions";
interface ProfileListActionSheetProps {
  isOpen: boolean;
  onClose: () => void;
  profileList: Profile[];
  updateActiveProfile: (id: number) => void;
  navigation: any;
}

const ProfileListActionSheet: React.FC<ProfileListActionSheetProps> = ({
  isOpen,
  onClose,
  profileList,
  updateActiveProfile,
  navigation,
}) => {
  const { t } = useTranslation();
  const { selectedLanguage } = useSelector(selectPermissions);
  const [isLoading, setIsLoading] = useState(true);
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 3000);
    return () => clearTimeout(timer);
  }, [isOpen]);
  return (
    <ActionSheet isOpen={isOpen} onClose={onClose} >
      <View style={styles.bottomSheetMainView}>
        <View style={[styles.bottomSheetRow]}>
          <View style={styles.moreOptionLeft}>
            <Text fontSize={"22"} fontWeight={"semibold"}>
              {t("Texts.Home.YourProfiles")}
            </Text>
          </View>
          <View style={styles.moreOptionRight}>
            <TouchableOpacity onPress={onClose}>
              <Close_New />
            </TouchableOpacity>
          </View>
        </View>

        <ScrollView contentContainerStyle={styles.scrollViewContent}>
          {isLoading ? (
            <SkeletonPlaceholder
              backgroundColor={appColor.smoke_white}
              highlightColor={appColor.skeletonGray}
            >
              <View style={styles.skeletonContainer}>
                {[...Array(1)].map((_, index) => (
                  <View key={index} style={styles.profilesList}>
                    <View style={styles.cardProfileImageSkeleton} />

                    <View style={styles.subContainer}>
                      <View style={styles.skeletonText} />
                      <View style={styles.skeletonSubText} />
                    </View>
                  </View>
                ))}
              </View>
            </SkeletonPlaceholder>
          ) : (
            <FlatList
              data={profileList}
              renderItem={({ item, index }) => (
                <TouchableOpacity
                  style={styles.profilesList}
                  key={index}
                  onPress={() => {
                    updateActiveProfile(item?.profile_id);
                    onClose();
                  }}
                >
                  {item?.image ? (
                    <FastImage
                      source={{ uri: item?.image }}
                      style={
                        item?.Profile_Verification?.is_verified_by_user_ind
                          ? styles.profileImage
                          : styles.cardProfileImage
                      }
                      resizeMode={FastImage.resizeMode.cover}
                    />
                  ) : (
                    <UserIcon
                      width={normalize(60)}
                      height={normalize(60)}
                      style={styles.percentageButton}
                    />
                  )}
                  {item?.Profile_Verification?.is_verified_by_user_ind && (
                    <Userverified style={styles.userVerified} />
                  )}
                  <View style={styles.profilesListRightView}>
                    <View style={styles.row}>
                      <Text1
                        style={styles.profileListItem}
                        ellipsizeMode="tail"
                        numberOfLines={1}
                      >
                        {item?.alias_nn ? item?.alias_nn : item?.name_nn}
                      </Text1>
                      {item?.Profile_Verification?.is_default_ind && (
                        <Text style={styles.defaultText}>
                          {t("Texts.Home.Default")}
                        </Text>
                      )}
                    </View>
                    <Text
                      fontSize={"14"}
                      fontWeight={"regular"}
                      color={appColor.userRole}
                      style={selectedLanguage == "ar" && styles.leftAlign}
                    >
                      {item?.designation}
                    </Text>
                  </View>
                  {item?.Profile_Verification?.is_active_profile_ind && (
                    <View style={styles.profilesListActiveIconView}>
                      <TickMark />
                    </View>
                  )}
                </TouchableOpacity>
              )}
              style={styles.flatList}
              contentContainerStyle={styles.flatListContent}
            />
          )}

          {/* Create profile button */}
          <TouchableOpacity
            onPress={() => {
              navigation.navigate(SCREEN_NAMES.createProfile);
              onClose();
            }}
            activeOpacity={0.95}
            style={styles.center}
          >
            <LinearGradient
              colors={appColor.gradientBtnColors}
              style={styles.createBtn}
            >
              <PlusCircle />
              <Text
                fontSize={"16"}
                fontWeight={"semibold"}
                px={"2"}
                color={appColor.white}
              >
                {t("Texts.Home.CreateAnotherProfile")}
              </Text>
            </LinearGradient>
          </TouchableOpacity>
        </ScrollView>
      </View>
    </ActionSheet>
  );
};

export default ProfileListActionSheet;
