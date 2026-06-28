import React, { FC } from "react";
import { View, TouchableOpacity, Text } from "react-native";
import Icon from "react-native-vector-icons/FontAwesome";

import styles from "./style";
import { BackIcon, ChevronRight } from "../../assets/svg";
import { IHeaderProps } from "./IHeaderInterface";
import { appColor } from "../../constants/colors";
import { useSelector } from "react-redux";
import { selectPermissions } from "../../redux/reducers/permissions";

export const Header: FC<IHeaderProps> = ({
  showBackArrow,
  screenName,
  onPressBack,
  headerRightContent,
  style,
  titleStyle,
  backIconColor,
}) => {
  const { selectedLanguage } = useSelector(selectPermissions);
  return (
    <View style={[styles.container, style]}>
      <View style={styles.headerLeft}>
        <View style={styles.headerContent}>
          {showBackArrow && (
            <View style={styles.backArrowContainer}>
              <TouchableOpacity
                onPress={onPressBack}
                style={styles.backArrowIcon}
              >
                {backIconColor ? (
                  <View style={{ marginTop: 12 }}>
                    <Icon
                      name={
                        selectedLanguage === "en" ? "angle-left" : "angle-right"
                      }
                      size={35}
                      color={appColor.white}
                    />
                  </View>
                ) : selectedLanguage == "en" ? (
                  <BackIcon color={"gray"} />
                ) : (
                  <ChevronRight />
                )}
              </TouchableOpacity>
            </View>
          )}
          {screenName && (
            <View style={styles.screenNameContainer}>
              <Text
                style={[
                  styles.screenName,
                  selectedLanguage == "ar" && styles.rtlText,
                  titleStyle,
                ]}
              >
                {screenName}
              </Text>
            </View>
          )}
        </View>
      </View>
      {headerRightContent}
    </View>
  );
};

export default Header;
