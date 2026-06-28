import React, { useEffect, useState } from "react";
import QRCode from "react-qr-code";
import {
  View,
  Text,
  TouchableOpacity,
  Share,
  Platform,
  SafeAreaView,
  BackHandler,
} from "react-native";
import dynamicLinks from "@react-native-firebase/dynamic-links";
import * as Clipboard from "expo-clipboard";
import { useSelector } from "react-redux";

//local imports
import styles from "./style";
import {
  Close_New,
  CompleteTag,
  CopyClipboard,
  UserIcon,
} from "../../assets/svg";
import { normalize } from "../../utils/normalize";
import { Config as Configuration } from "../../api/config";
import { Header, Loader } from "../../components";
import { apiService } from "../../api/apiservice";
import { Toast } from "native-base";
import { handleTokenExpiry } from "../../utils/functions";
import FastImage from "react-native-fast-image";
import { useTranslation } from "react-i18next";
import Texts from "../../constants/texts";

const ShareProfile = ({ navigation, route }: any) => {
  const { profile } = route?.params;
  const { t } = useTranslation();
  const { activeProfile } = useSelector((state: any) => state.login);

  const [shareProfileLink, setShareProfileLink] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [qrDetails, setQRDetails] = useState("");
  useEffect(() => {
    getProfileQRCodeDetails();
  }, []);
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
  const getProfileQRCodeDetails = async () => {
    const profileId =
      profile?.Profile_Verification?.id || activeProfile?.profile_id;

    setIsLoading(true);
    await apiService
      .get({
        endPoint: `${Configuration.BaseURL}${Configuration.EndPoints.GetQRCode}${profileId}/`,
        withCredentials: true,
      })
      .then((response: any) => {
        setIsLoading(false);
        if (response?.status === 200) {
          setQRDetails(response?.data?.data);
          // shareUserProfile();
        }
      })
      .catch((error) => {
        setIsLoading(false);
        if (error?.response?.status == 401) {
          handleTokenExpiry(navigation);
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

  const shareUserProfile = async () => {
    const link = await dynamicLinks().buildLink({
      link: `https://antro.page.link/?link=https://dev.antrocorp.com/details?details/${activeProfile?.antro_id}&apn=com.antro`,
      domainUriPrefix: "https://antro.page.link",
      ...Texts.PlatformBundleId,
    });
    const decodedURL = decodeURIComponent(link);
    setShareProfileLink(decodedURL);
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

  const copyToClipBoard = async () => {
    await Clipboard.setStringAsync(shareProfileLink);
  };

  const renderCloseIcon = () => (
    <TouchableOpacity
      onPress={() => navigation.goBack()}
      style={styles.closeView}
    >
      <Close_New />
    </TouchableOpacity>
  );

  const renderUserInformation = () => (
    <>
      <View style={styles.row}>
        {activeProfile?.image ? (
          <FastImage
            source={{ uri: activeProfile?.image }}
            style={styles.cardProfileImage}
          />
        ) : (
          <UserIcon
            width={normalize(118)}
            height={normalize(118)}
            style={styles.userIcon}
          />
        )}
      </View>
      <View style={{ ...styles.row, width: "80%", alignSelf: "center" }}>
        <Text style={styles.userName}>{activeProfile?.name_nn}</Text>
        {activeProfile?.Profile_Verification?.is_verified_by_user_ind && (
          <CompleteTag style={styles.userVerified} />
        )}
      </View>
      <View style={styles.row}>
        <Text style={styles.userRole}>{activeProfile?.designation}</Text>
      </View>
    </>
  );

  const renderQRcodeSection = () => (
    <View style={styles.profileCardBack}>
      <QRCode value={qrDetails} size={250} />
    </View>
  );

  const renderClipboardSection = () => (
    <View style={[styles.shareLinkText]}>
      <View style={styles.headerLeft}>
        <Text numberOfLines={1} ellipsizeMode="tail" style={styles.linkLabel}>
          {shareProfileLink}
        </Text>
      </View>
      <View style={[styles.headerRight]}>
        <TouchableOpacity onPress={copyToClipBoard}>
          <CopyClipboard />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.safeAreaMain}>
        <Header
          showBackArrow
          screenName={t("Texts.ShareProfile.ShareText")}
          onPressBack={() => navigation.goBack()}
          titleStyle={styles.shareProfileText}
        />
        <View style={styles.container}>
          {renderUserInformation()}

          {renderQRcodeSection()}

          {/* {renderClipboardSection()} */}
        </View>
        <Loader visible={isLoading} />
      </View>
    </SafeAreaView>
  );
};

export default ShareProfile;
