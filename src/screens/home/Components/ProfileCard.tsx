import React, { useState } from "react";
import {
  ImageBackground,
  TouchableOpacity,
  View,
  Text,
  Modal,
  TouchableHighlight,
  Animated,
} from "react-native";
import FastImage from "react-native-fast-image";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";

// SVGs & Components
import {
  UserIcon,
  Heart,
  HeartFill,
  Comment,
  Phone,
  Email,
  BriefCase,
  ShareBlack,
  FlipBlack,
  Menu1,
} from "../../../assets/svg";
import CircularProgress from "../../../components/circlularProgress";
import styles from "../style";
import { appColor } from "../../../constants/colors";
import { normalize } from "../../../utils/normalize";
import { SCREEN_NAMES } from "../../../constants";
import BackCard from "../../../components/cards/backCard";
import { ProfileCardProps } from "../IHomeInterface";
import { selectPermissions } from "../../../redux/reducers/permissions";
import FlipCard from "./FlipCard";
import { TEMPLATE_HEIGHT, TEMPLATE_WIDTH } from "../../../constants/constants";

const ProfileCard: React.FC<ProfileCardProps> = ({
  profileData,
  isProfileFlip,
  percentage,
  navigation,
  opacityAnimation,
  handleUserFlipAction,
  handleToggleLike,
  handleProfileClickOption,
  setShowProfileModal,
  qrDetails,
  showLike,
}) => {
  const { t } = useTranslation();
  const { selectedLanguage } = useSelector(selectPermissions);
  const [modalVisible, setModalVisible] = useState(false);
  const [image, setImage] = useState("");
  const [imageType, setImageType] = useState("");
  const [isFlipping, setIsFlipping] = useState(false);
  const [cardSize, setCardSize] = useState({ width: 0, height: 0 });

  const profileTemplate =
    profileData?.template_preference?.selected_template_fk;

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
        if (id === "name") {
          displayText = profileData?.alias_nn || text;
        } else if (id === "email") {
          displayText = profileData?.email || text;
        } else if (id === "phone") {
          displayText = profileData?.phone_number || text;
        }

        return (
          <View style={{ backgroundColor: "red" }}>
            <Text key={id} style={commonStyle}>
              {displayText}
            </Text>
          </View>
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

  const handleImagePress = (uri: any, type: any) => {
    setModalVisible(true);
    setImageType(type);
    setImage(uri);
  };

  const handleShareProfile = () => {
    if (!profileData?.Profile_Verification?.disabled) {
      navigation.navigate(SCREEN_NAMES.shareprofile, { profile: profileData });
    }
  };

  const renderCustomProfileHeader = () => (
    <View>
      <View>
        {profileData?.Profile_Verification?.is_corporate_ind &&
          profileData?.company_logo &&
          cardSize.width > 0 && (
            <TouchableOpacity
              onPress={() =>
                handleImagePress(profileData?.company_logo, "company")
              }
              // style={getElementStyleById("companyLogo")}
            >
              <FastImage
                source={{ uri: profileData?.company_logo }}
                style={getElementStyleById("companyLogo")}
                resizeMode={FastImage.resizeMode.cover}
              />
            </TouchableOpacity>
          )}
      </View>

      <View>
        <View>
          {
            profileData?.image && cardSize.width > 0 && cardSize.height > 0 && (
              <TouchableOpacity
                onPress={() => handleImagePress(profileData?.image, "user")}
                // style={getElementStyleById("profileImage")}
              >
                <FastImage
                  source={{ uri: profileData?.image }}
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
            profileData?.designation
              ? styles.profileTextContainer
              : styles.profileNameContainer
          }
        >
          {/* {renderAlias()} */}
          {profileData?.designation && (
            <Text
              style={styles.userDesignation}
              numberOfLines={1}
              ellipsizeMode="tail"
            >
              {profileData?.designation}
            </Text>
          )}
        </View>
      </View>
    </View>
  );
  const renderAlias = () => {
    if (profileData?.alias_nn?.includes(" ")) {
      const [firstName, lastName] = profileData?.alias_nn.split(" ");
      return (
        <Text numberOfLines={1} ellipsizeMode="tail" style={styles.firstName}>
          {firstName} <Text style={styles.lastName}>{lastName}</Text>
        </Text>
      );
    }
    return <Text style={styles.firstName}>{profileData?.alias_nn}</Text>;
  };
  const renderCardFooter = () => (
    <View style={styles.footer}>
      <View style={styles.headerLeft}>
        {showLike && (
          <TouchableOpacity
            style={styles.row}
            onPress={() => handleToggleLike(profileData?.liked)}
          >
            {profileData?.liked ? <HeartFill /> : <Heart />}
            <Text style={styles.count}>{profileData?.likes_count}</Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity
          style={styles.row}
          onPress={() =>
            navigation.navigate(SCREEN_NAMES.viewProfile, {
              ProfileID: profileData?.antro_id,
              id: profileData?.profile_id,
              comingFrom: "scroll",
              from: "home",
            })
          }
        >
          <Comment style={styles.commentIcon} />
          <Text style={styles.count}>{profileData?.all_comments_count}</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        style={styles.percentageButton}
        onPress={() => {
          if (
            !profileData?.Profile_Verification?.is_corporate_ind &&
            percentage !== 100
          ) {
            setShowProfileModal(true);
          }
        }}
      >
        <CircularProgress
          progress={Math.floor(Number(percentage))}
          size={normalize(30)}
          progressCircleColor={percentage === 100 ? appColor.green : undefined}
        />
      </TouchableOpacity>

      <TouchableOpacity onPress={handleShareProfile}>
        <ShareBlack />
      </TouchableOpacity>

      <TouchableOpacity
        onPress={handleUserFlipAction}
        style={styles.flipButton}
      >
        <FlipBlack />
      </TouchableOpacity>
    </View>
  );

  const renderImageEnlargeModal = () => (
    <Modal
      transparent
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
            imageType === "user"
              ? FastImage.resizeMode.cover
              : FastImage.resizeMode.contain
          }
        />
      </TouchableOpacity>
    </Modal>
  );

  const renderProfileHeader = (profileTemplate: any) => (
    <View style={styles.profileHeader}>
      <View style={styles.companyLogoContainer}>
        {profileData?.Profile_Verification?.is_corporate_ind &&
          profileData?.company_logo && (
            <TouchableOpacity
              onPress={() =>
                handleImagePress(profileData?.company_logo, "company")
              }
            >
              <FastImage
                source={{ uri: profileData?.company_logo }}
                style={styles.companyImage}
                resizeMode={FastImage.resizeMode.contain}
              />
            </TouchableOpacity>
          )}
      </View>

      <View style={styles.profileInfoContainer}>
        <View style={styles.profileImageContainer}>
          {profileData?.image ? (
            <TouchableOpacity
              onPress={() => handleImagePress(profileData?.image, "user")}
            >
              <FastImage
                source={{ uri: profileData?.image }}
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
            profileData?.designation
              ? styles.profileTextContainer
              : styles.profileNameContainer
          }
        >
          {/* <Text
            numberOfLines={1}
            ellipsizeMode="tail"
            style={[
              styles.firstName,
              { color: profileTemplate ? appColor.black : appColor.white },
            ]}
          >
            {profileData?.alias_nn}
          </Text> */}
          {renderAlias()}
          {profileData?.designation && (
            <Text
              style={styles.userDesignation}
              numberOfLines={1}
              ellipsizeMode="tail"
            >
              {profileData?.designation}
            </Text>
          )}
          {(profileData?.designation || profileData?.alias_nn) && (
            <View style={styles.lineDivider} />
          )}
        </View>
      </View>
    </View>
  );

  const renderContactInfo = () => (
    <View style={styles.phoneContainer}>
      {!!profileData?.company_name && (
        <View style={styles.phoneRow}>
          <BriefCase style={selectedLanguage == "ar" && styles.margin} />
          <Text
            style={{ ...styles.userRole, width: "72%" }}
            numberOfLines={1}
            ellipsizeMode="tail"
          >
            {profileData?.company_name}
          </Text>
        </View>
      )}

      {profileData?.phone_number && profileData?.phone_number !== null && (
        <View
          style={
            (profileData?.company_name == "" ||
              profileData.company_name == null) &&
            (profileData?.email == "" || profileData?.email == null)
              ? styles.phoneRow
              : styles.contactRow
          }
        >
          <Email style={selectedLanguage == "ar" && styles.margin} />
          <Text style={styles.userRole}>{profileData?.phone_number}</Text>
        </View>
      )}

      {profileData?.email && profileData?.email !== "" && (
        <View
          style={
            (profileData?.company_name == "" ||
              profileData?.company_name == null) &&
            (profileData?.phone_number == "" ||
              profileData?.phone_number == null)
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
            {profileData?.email}
          </Text>
        </View>
      )}
    </View>
  );

  const handleFlipAnimation = () => {
    Animated.timing(opacityAnimation, {
      toValue: 0,
      duration: 100,
      useNativeDriver: true,
    }).start(() => {
      setIsFlipping(true);
    });
  };

  const renderBackCard = () => {
    let profileTemplate =
      profileData?.template_preference?.selected_template_fk;
    return (
      <BackCard
        userName={profileData?.name_nn}
        qrDetails={qrDetails}
        handleUserFlipAction={handleUserFlipAction}
        cardStyle={styles.profileCardView}
        itemDetails={profileTemplate}
      />
    );
  };

  const renderFrontCard = () => (
    <TouchableHighlight
      style={styles.cardContainer}
      underlayColor="transparent"
      onPress={() =>
        navigation.navigate(SCREEN_NAMES.viewProfile, {
          ProfileID: profileData?.antro_id,
          id: profileData?.profile_id,
          comingFrom: "view",
          from: "home",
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
              {renderCustomProfileHeader()}
              {renderTemplateElements()}
            </>
          ) : (
            <>
              {renderProfileHeader(profileTemplate)}
              {renderContactInfo()}
            </>
          )}
          <View style={styles.menuContainer}>
            <TouchableOpacity onPress={handleProfileClickOption}>
              <Menu1 />
            </TouchableOpacity>
          </View>
        </ImageBackground>
        {renderCardFooter()}
        {renderImageEnlargeModal()}
      </View>
    </TouchableHighlight>
  );

  return (
    <FlipCard
      style={{ alignSelf: "center" }}
      perspective={1000}
      flipHorizontal
      friction={2}
      flipVertical={false}
      flip={isProfileFlip}
      clickable={false}
      onFlipStart={handleFlipAnimation}
    >
      {renderFrontCard()}
      {renderBackCard()}
    </FlipCard>
  );
};

export default ProfileCard;
