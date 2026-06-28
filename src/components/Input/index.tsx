import React, { useState } from "react";
import { Text, View } from "react-native";
import { TextInput } from "react-native-paper";

import { styles } from "./styles";
import { appColor } from "../../constants/colors";
import { InputProps } from "./IInputInterface";

export const Input = ({
  inputContainerStyle,
  secureTextEntry,
  containerStyle,
  inputStyle,
  textStyle,
  textErrorStyle,
  value,
  placeholder = "",
  textError,
  onFocus,
  onBlur,
  onChangeText = () => {},
  maxLength,
  keyboardType,
  multiline = false,
  numberOfLines = 1,
  disabled = false,
  onSubmitEditing,
  inputLabel,
  isReadOnly,
  ref,
  isFocused,
}: InputProps) => {
  const [isFocus, isFocussed] = useState<boolean>(false);
  return (
    <View style={containerStyle}>
      <View
        style={[
          styles.inputContainer,
          inputContainerStyle,
          isFocus && styles.isFocusBorder,
        ]}
      >
        <View style={[styles.textInput]}>
          <View style={styles.wrapInput}>
            <TextInput
              mode="outlined"
              label={inputLabel}
              placeholderTextColor={appColor.placeHolder}
              activeOutlineColor={
                isFocused ? appColor.primary_new : appColor.placeHolder
              }
              outlineColor={appColor.placeHolder}
              secureTextEntry={secureTextEntry}
              style={[styles.input, textStyle]}
              value={value}
              placeholder={placeholder}
              onChangeText={onChangeText}
              maxLength={maxLength}
              keyboardType={keyboardType}
              multiline={multiline}
              numberOfLines={numberOfLines}
              editable={!disabled}
              onSubmitEditing={onSubmitEditing}
              outlineStyle={styles.outline}
              contentStyle={inputStyle}
              readOnly={isReadOnly}
              ref={ref}
              onFocus={onFocus}
              onBlur={onBlur}
            />
          </View>
        </View>
      </View>
      {textError && (
        <Text style={[styles.textError, textErrorStyle]}>{textError}</Text>
      )}
    </View>
  );
};

export default Input;
