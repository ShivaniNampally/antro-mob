import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
} from "react-native";
import Icon from "react-native-vector-icons/FontAwesome";
import FastImage from "react-native-fast-image";

import { appColor } from "../../constants/colors";
import { GroupIcon } from "../../assets/svg";
import { SCREEN_NAMES } from "../../constants";
import { styles } from "./styles";
import { CustomHeaderProps } from "./ICustonHeader";
import { useSelector } from "react-redux";
import { selectPermissions } from "../../redux/reducers/permissions";

const CustomHeader: React.FC<CustomHeaderProps> = ({
  groupName,
  onBackPress,
  groupImage,
  chatGroupId,
  navigation,
  viewStyle,
  members,
}) => {
  const { selectedLanguage } = useSelector(selectPermissions);

  const [dropdownVisible, setDropdownVisible] = useState(false);

  const handleCloseDropdown = () => {
    setDropdownVisible(false);
  };

  const handlePressOutside = () => {
    if (dropdownVisible) {
      handleCloseDropdown();
    }
  };
  const memberNames = members
    ?.map((member: { name: string }) => member?.name)
    ?.join(", ");
  return (
    <TouchableWithoutFeedback onPress={handlePressOutside}>
      <View style={[styles.headerContainer, viewStyle]}>
        <TouchableOpacity onPress={onBackPress} style={styles.backButton}>
          <Icon
            name={selectedLanguage == "en" ? "angle-left" : "angle-right"}
            size={24}
            color={appColor.black}
          />
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() =>
            navigation.navigate(SCREEN_NAMES.ChatGroupInfo, {
              chatGroupId: chatGroupId,
            })
          }
          style={styles.row}
        >
          <View style={styles.imageContainer}>
            {groupImage ? (
              <FastImage
                source={{ uri: groupImage }}
                style={styles.profileImage}
              />
            ) : (
              <GroupIcon style={styles.profileImage} />
            )}
          </View>
          <View style={styles.flexColumn}>
            <Text
              style={styles.groupName}
              numberOfLines={1}
              ellipsizeMode="tail"
            >
              {groupName}
            </Text>
            <Text style={styles.members} numberOfLines={1} ellipsizeMode="tail">
              {memberNames}
            </Text>
          </View>
        </TouchableOpacity>
      </View>
    </TouchableWithoutFeedback>
  );
};

export default CustomHeader;
