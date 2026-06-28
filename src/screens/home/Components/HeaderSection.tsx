import React from "react";
import { View, TouchableOpacity, Image, Text } from "react-native";
import { QRIcon, Bell, UserIcon } from "../../../assets/svg";
import styles from "../style";
import { normalize } from "../../../utils/normalize";
import FastImage from "react-native-fast-image";

interface HeaderSectionProps {
  activeProfile: any;
  handleQRIconPress: () => void;
  openNotificationToast: () => void;
  handleMoreOption: () => void;
  imageData: any;
  notificationCount: number;
}

const HeaderSection: React.FC<HeaderSectionProps> = ({
  activeProfile,
  handleQRIconPress,
  openNotificationToast,
  handleMoreOption,
  imageData,
  notificationCount,
}) => {
  return (
    <View style={styles.headerBackground}>
      <View style={styles.headerLeft}>
        <TouchableOpacity onPress={handleMoreOption}>
          {imageData ? (
            <FastImage
              source={{ uri: imageData }}
              style={styles.headerProfileImage}
              resizeMode={FastImage.resizeMode.cover}
            />
          ) : (
            <UserIcon
              width={normalize(45)}
              height={normalize(45)}
              style={styles.userIcon}
            />
          )}
        </TouchableOpacity>
      </View>
      <View style={styles.headerRight}>
        <TouchableOpacity style={styles.qrbutton} onPress={handleQRIconPress}>
          <QRIcon />
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.qrbutton}
          onPress={openNotificationToast}
        >
          <Bell />
          {notificationCount > 0 && (
            <View style={styles.badgeContainer}>
              <Text style={styles.badgeText}>
                {notificationCount > 99 ? "99+" : notificationCount}
              </Text>
            </View>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default HeaderSection;
