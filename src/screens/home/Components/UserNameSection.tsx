import React from "react";
import { Dimensions, View } from "react-native";
import { useTranslation } from "react-i18next";

//local imports
import { Text } from "../../../components";
import { NotoWaveHand } from "../../../assets/svg";
import styles from "../style";

interface UserNameSectionProps {
  user_data: any;
}

const { width } = Dimensions.get("window");

const UserNameSection: React.FC<UserNameSectionProps> = ({ user_data }) => {
  const { t } = useTranslation();

  const renderName = () => {
    if (user_data?.userName !== null || user_data?.userName !== "") {
      return `Hi ${user_data?.userName}`;
    } else {
      return `Hi ${user_data?.fullName}`;
    }
  };

  const adjustedFontSize =
    width < 300 ? styles.smallHelloText : styles.helloText;

  return (
    <View style={styles.headerView}>
      <View style={{ ...styles.row, width: "95%" }}>
        <Text style={adjustedFontSize} numberOfLines={1} ellipsizeMode="tail">
          {renderName()}
        </Text>
        <NotoWaveHand />
      </View>
      <Text style={styles.helloSubtext}>{t("Texts.Home.SocialReach")}</Text>
    </View>
  );
};

export default UserNameSection;
