import React from "react";
import { Text, TouchableOpacity, View } from "react-native";
import Icon from "react-native-vector-icons/Ionicons";

import { appColor } from "../../../constants/colors";
import styles from "../styles";

const SelectedField = ({ field, onRemove }: any) => (
  <View style={styles.selectedField}>
    <Text style={styles.selectedItem}>{field}</Text>
    <TouchableOpacity onPress={onRemove}>
      <Icon name="close" color={appColor.black} style={styles.closeIcon} />
    </TouchableOpacity>
  </View>
);

export default SelectedField;
