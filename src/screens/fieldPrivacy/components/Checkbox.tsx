import React from "react";
import { Text, TouchableOpacity, View } from "react-native";
import LinearGradient from "react-native-linear-gradient";

import styles from "../styles";
import { appColor } from "../../../constants/colors";
import { TickMark } from "../../../assets/svg";

const CheckBox = ({ selected, onPress, label }: any) => {
  return (
    <TouchableOpacity onPress={onPress} style={styles.checkBoxContainer}>
      <View
        style={[
          styles.checkBox,
          { borderColor: selected ? appColor.primary : appColor.placeHolder },
        ]}
      >
        {selected && (
          <LinearGradient
            colors={appColor.gradientBtnColors}
            style={styles.checkBoxGradient}
          >
            <TickMark />
          </LinearGradient>
        )}
      </View>
      <Text style={styles.fields}>{label}</Text>
    </TouchableOpacity>
  );
};

export default CheckBox;
