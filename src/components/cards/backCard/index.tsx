import React, { FunctionComponent } from "react";
import LinearGradient from "react-native-linear-gradient";
import { appColor } from "../../../constants/colors";
import { ImageBackground, Text, TouchableOpacity, View } from "react-native";
import { FlipBlack, FlipNew } from "../../../assets/svg";
import QRCode from "react-qr-code";
import { BackCardProps } from "./IBackcardInterface";
import styles from "./styles";
import { useTranslation } from "react-i18next";
import { WINDOW_WIDTH } from "../../../utils/normalize";

const BackCard: FunctionComponent<BackCardProps> = ({
  userName,
  handleUserFlipAction,
  qrDetails,
  cardStyle,
  itemDetails,
}) => {
  const { t } = useTranslation();

  if (itemDetails) {
    return (
      <ImageBackground
        resizeMode="cover"
        source={{
          uri: itemDetails?.background_image || t("Texts.Common.Image"),
        }}
        style={[styles.profileCard, { width: WINDOW_WIDTH / 1.12 }]}
      >
        <View style={styles.row}>
          <View style={styles.headerLeft}>
            <Text style={styles.userName} numberOfLines={1}>
              {userName}
            </Text>
          </View>
          <View style={styles.headerRight}>
            <TouchableOpacity onPress={handleUserFlipAction}>
              <FlipBlack />
            </TouchableOpacity>
          </View>
        </View>
        <View style={styles.profileCardBack}>
          <View style={styles.qrView}>
            {qrDetails && <QRCode value={qrDetails} size={140} />}
          </View>
        </View>
      </ImageBackground>
    );
  } else {
    return (
      <LinearGradient
        colors={appColor?.cardColors}
        style={[styles.profileCard, cardStyle]}
      >
        <View style={styles.row}>
          <View style={styles.headerLeft}>
            <Text style={styles.userName} numberOfLines={1}>
              {userName}
            </Text>
          </View>
          <View style={styles.headerRight}>
            <TouchableOpacity onPress={handleUserFlipAction}>
              <FlipNew />
            </TouchableOpacity>
          </View>
        </View>
        <View style={styles.profileCardBack}>
          <View style={styles.qrView}>
            {qrDetails !== "" && <QRCode value={qrDetails} size={140} />}
          </View>
        </View>
      </LinearGradient>
    );
  }
};

export default BackCard;
