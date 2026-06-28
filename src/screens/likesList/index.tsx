import React from "react";
import {
  View,
  Text,
  Image,
  ScrollView,
  SafeAreaView,
  TouchableOpacity,
} from "react-native";
import { styles } from "./styles";
import Header from "../../components/header";
import { SCREEN_NAMES } from "../../constants";
import { useTranslation } from "react-i18next";
import { UserIcon } from "../../assets/svg";

const LikesList = ({ navigation, route }: any) => {
  const { t } = useTranslation();
  const { likes } = route?.params;
  const renderItem = ({ item, index }: any) => {
    const isLastItem = index === likes?.length - 1;
    return (
      <TouchableOpacity
        style={[styles.userItemContainer, isLastItem && styles.noBorder]}
        onPress={() => {
          navigation.push(SCREEN_NAMES.viewProfile, {
            ProfileID: item?.antro_id,
          });
        }}
      >
        {item?.image ? (
          <Image source={{ uri: item?.image }} style={styles.userImage} />
        ) : (
          <UserIcon style={styles.icon} />
        )}
        <View style={styles.userTextContainer}>
          <Text
            style={styles.userNameText}
            numberOfLines={1}
            ellipsizeMode="tail"
          >
            {item?.name}
          </Text>
          <Text
            style={styles.userEmailText}
            numberOfLines={1}
            ellipsizeMode="tail"
          >
            {item?.email ? item?.email : item?.phone_number}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.safeAreaMain}>
      <Header
        showBackArrow
        screenName={t("Texts.ProfileLikes.ProfileLikes")}
        onPressBack={() => navigation.goBack()}
      />
      <ScrollView
        contentContainerStyle={styles.userListContent}
        showsVerticalScrollIndicator={false}
      >
        {likes?.map((item: any, index: number) => (
          <View key={item?.antro_id}>{renderItem({ item, index })}</View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
};

export default LikesList;
