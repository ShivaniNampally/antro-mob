import React, { FC, useState } from "react";
import {
  ImageBackground,
  Text,
  TouchableHighlight,
  TouchableOpacity,
  View,
} from "react-native";
import FastImage from "react-native-fast-image";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";

//local imports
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
} from "../../../assets/svg";
import { normalize } from "../../../utils/normalize";
import { styles } from "../styles";
import { SCREEN_NAMES } from "../../../constants";
import { SearchListItemProps } from "../ISearchInterface";
import { selectPermissions } from "../../../redux/reducers/permissions";
import { TEMPLATE_HEIGHT, TEMPLATE_WIDTH } from "../../../constants/constants";

const SearchListItem: FC<SearchListItemProps> = ({
  navigation,
  item,
  handleImagePress,
  handleProfileLikesAction,
  handleProfileSaveAction,
}) => {
  const { t } = useTranslation();
  const { selectedLanguage } = useSelector(selectPermissions);
  const [cardSize, setCardSize] = useState({ width: 0, height: 0 });

  const profileTemplate = item?.template_preference?.selected_template_fk;

  const renderAlias = () => {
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

  const renderTemplateElements = () => {
    if (
      !profileTemplate?.template_data?.elements ||
      !cardSize.width ||
      !cardSize.height
    )
      return null;

    const scaleX = cardSize.width / TEMPLATE_WIDTH;
    const scaleY = cardSize.height / TEMPLATE_HEIGHT;

    return profileTemplate.template_data.elements.map((element: any) => {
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

  const getElementStyleById = (id: string) => {
    const element = profileTemplate?.template_data?.elements?.find(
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
                style={getElementStyleById("companyLogo")}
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
                  style={getElementStyleById("profileImage")}
                  resizeMode={FastImage.resizeMode.cover}
                />
              </TouchableOpacity>
            )
            // : (
            //   <UserIcon
            //     width={normalize(42)}
            //     height={normalize(42)}
            //     style={getElementStyleById("profileImage")}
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
      <View style={styles.companyLogoContainer}>
        {item?.Profile_Verification?.is_corporate_ind && item?.company_logo && (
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
              style={styles.icon}
            />
          )}
        </View>
        <View
          style={
            item?.designation
              ? styles.profileTextContainer
              : styles.profileNameContainer
          }
        >
          {renderAlias()}
          {item?.designation && (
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

  const renderContactInfo = () => (
    <View style={styles.phoneContainer}>
      {item?.company_name &&
        item?.company_name !== null &&
        item?.company_name !== "" && (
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
              {item?.company_name}
            </Text>
          </View>
        )}
      {item?.phone_number && item?.phone_number !== null && (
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
      {item?.email && item?.email !== "" && (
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

  return (
    <TouchableHighlight
      style={styles.cardContainer}
      onPress={() =>
        navigation.navigate(SCREEN_NAMES.viewProfile, {
          ProfileID: item?.antro_id,
          id: item?.profile_id,
          comingFrom: "detail",
        })
      }
    >
      <View>
        <ImageBackground
          onLayout={handleLayout}
          resizeMode="cover"
          source={{
            uri: profileTemplate?.background_image || t("Texts.Common.Image"),
          }}
          style={styles.imageBackground}
        >
          {profileTemplate ? (
            <>
              {renderCustomProfileHeader(item)}
              {renderTemplateElements()}
            </>
          ) : (
            <>
              {renderProfileHeader(item)}
              {renderContactInfo()}
            </>
          )}
        </ImageBackground>

        <View style={styles.footer}>
          <View style={styles.headerLeft}>
            <TouchableOpacity
              style={styles.row}
              onPress={handleProfileLikesAction}
            >
              {item?.liked ? (
                <HeartFill style={styles.heartIcon} />
              ) : (
                <Heart style={styles.heartIcon} />
              )}
              <Text style={styles.count}>{item?.likes_count}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() =>
                navigation.navigate(SCREEN_NAMES.viewProfile, {
                  ProfileID: item?.antro_id,
                  id: item?.profile_id,
                  comingFrom: "detail",
                })
              }
              style={styles.row}
            >
              <Comment style={styles.chatIcon} />
              <Text style={styles.count}>{item?.all_comments_count}</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            onPress={handleProfileSaveAction}
            style={styles.headerRight}
          >
            {item?.saved ? <Save /> : <UnSave />}
          </TouchableOpacity>
        </View>
      </View>
    </TouchableHighlight>
  );
};

export default SearchListItem;
