import React from "react";
import { SafeAreaView, TouchableOpacity, View } from "react-native";
import { styles } from "./styles";
import { Close_New } from "../../assets/svg";
import FastImage from "react-native-fast-image";

const ShowProfileImage = ({ navigation, route }: any) => {
  const { profileImage } = route?.params || {};

  return (
    <SafeAreaView style={styles.container}>
      <TouchableOpacity
        onPress={() => navigation.goBack()}
        style={styles.closeView}
        accessibilityLabel="Close Profile Image"
        accessible={true}
      >
        <Close_New />
      </TouchableOpacity>

      <View style={styles.centerView}>
        <FastImage
          source={{ uri: profileImage }}
          style={styles.mainProfileImage}
        />
      </View>
    </SafeAreaView>
  );
};

export default ShowProfileImage;
