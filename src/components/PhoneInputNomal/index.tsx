import React, { FunctionComponent } from "react";
import { View, Text, TouchableOpacity } from "react-native";

import styles from "./styles";
import Input from "../Input";
import { PhoneInputProps } from "./INormalInputInterface";
import { useTranslation } from "react-i18next";
import { normalize } from "../../utils/normalize";

export const PhoneInputNomal: FunctionComponent<PhoneInputProps> = ({
  phoneNumber,
  style,
  isVerified = false,
  errorMessage,
  placeholder = " ",
  errorMessageStyle,
  onVerifyPress,
  onChange,
  isReadOnly,
  onSubmitEditing,
  containerStyle,
  keyboardType,
  maxLength,
  inputStyle,
  isVerifyDisabled = false,
  textStyle,
  inputLabel,
  ref,
  onBlur,
  onFocus,
  isFocused,
}) => {
  const { t } = useTranslation();
  const handleVerifyPress = () => {
    if (!isVerifyDisabled) {
      onVerifyPress();
    }
  };
  return (
    <View style={[styles.container, style]}>
      <View style={styles.innerContainer}>
        <Input
          onFocus={onFocus}
          placeholder={placeholder}
          value={phoneNumber}
          textError={errorMessage}
          onChangeText={(text) => {
            onChange(text);
          }}
          textErrorStyle={styles.textErrorStyle}
          containerStyle={[styles.emailInputMargin, containerStyle]}
          onSubmitEditing={onSubmitEditing}
          keyboardType={keyboardType}
          maxLength={maxLength}
          inputLabel={inputLabel ?? t("Texts.Registration.PhoneNumber")}
          inputStyle={inputStyle}
          isReadOnly={isReadOnly}
          textStyle={textStyle}
          ref={ref}
          onBlur={onBlur}
          isFocused={isFocused}
        />
        {!isVerified && phoneNumber && phoneNumber.length > 9 && (
          <TouchableOpacity
            onPress={() => handleVerifyPress()}
            hitSlop={styles.hitslop}
            disabled={isVerifyDisabled}
            style={{ opacity: isVerifyDisabled ? 0.5 : 1 }}
          >
            <Text style={styles.verifyText}>
              {t("Texts.AdditionalDetails.Verify")}
            </Text>
          </TouchableOpacity>
        )}
        {isVerified && (
          <Text style={styles.verifiedText}>
            {t("Texts.AdditionalDetails.Verified")}
          </Text>
        )}
      </View>
      {errorMessage !== "" && (
        <Text style={[styles.textError, errorMessageStyle]}>
          {errorMessage}
        </Text>
      )}
    </View>
  );
};

export default PhoneInputNomal;
