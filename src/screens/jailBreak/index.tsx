import React from "react";
import { View, Text } from "react-native";
import EntypoIcon from "react-native-vector-icons/Entypo";

import { styles } from "./styles";
import Texts from "../../constants/texts";

const JailBrakeScreen = () => {
  return (
    <View style={styles.offlineContainer}>
      <EntypoIcon
        name="warning"
        size={50}
        style={styles.icon}
        color="#D3D3D2"
      />
      <Text style={styles.titleText}>{Texts.JailBreak.Error}</Text>
      <Text style={styles.offlineText}>{Texts.JailBreak.Subtitle}</Text>
      <Text style={styles.subtitle}>{Texts.JailBreak.Description}</Text>
    </View>
  );
};

export default JailBrakeScreen;
