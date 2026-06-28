import React, { FunctionComponent } from "react";
import { TouchableOpacity, View, Text, ActivityIndicator } from "react-native";

import styles from "./styles";
import { ButtonProps } from "./IButtonInterface";
import LinearGradient from "react-native-linear-gradient";
import { appColor } from "../../constants/colors";

const TouchArea = {
  top: 10,
  bottom: 10,
  left: 10,
  right: 10,
};

export const Button: FunctionComponent<ButtonProps> = ({
  text,
  style,
  secondary,
  disabled = false,
  icon,
  onPress,
  textStyle,
  loader,
}) => {
  const renderContent = () => {
    if (loader) {
      return <ActivityIndicator color={appColor.white} size="small" />;
    } else {
      return (
        <Text numberOfLines={1} style={[styles.text, textStyle]}>
          {text}
        </Text>
      );
    }
  };
  if (secondary) {
    return (
      <View style={[styles.button, style]}>
        <TouchableOpacity
          onPress={onPress}
          hitSlop={TouchArea}
          disabled={disabled}
          accessible={false}
          style={[styles.button, secondary && styles.secondary, style]}
        >
          {icon && (
            <View accessible={false} style={styles.iconView}>
              {icon}
            </View>
          )}

          {renderContent()}
        </TouchableOpacity>
      </View>
    );
  } else if (disabled) {
    return (
      <View
        style={[
          styles.button,
          secondary && styles.secondary,
          disabled && styles.disabled,
          style,
        ]}
      >
        <TouchableOpacity
          onPress={onPress}
          hitSlop={TouchArea}
          disabled={disabled}
          accessible={false}
        >
          {icon && (
            <View accessible={false} style={styles.iconView}>
              {icon}
            </View>
          )}

          {renderContent()}
        </TouchableOpacity>
      </View>
    );
  } else {
    return (
      <LinearGradient
        colors={appColor?.gradientBtnColors}
        style={[styles.button, style]}
        start={{ x: 1, y: 0.5 }}
        end={{ x: 0, y: 0.5 }}
      >
        <TouchableOpacity
          onPress={onPress}
          hitSlop={TouchArea}
          disabled={disabled}
          accessible={false}
          style={[styles.button, style]}
        >
          {icon && (
            <View accessible={false} style={styles.iconView}>
              {icon}
            </View>
          )}
          {renderContent()}
        </TouchableOpacity>
      </LinearGradient>
    );
  }
};
export default Button;
