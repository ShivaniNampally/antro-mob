import React, { FunctionComponent } from "react";
import { View, Text, TouchableOpacity } from "react-native";

import styles from "./styles";
import { Validations } from "../../utils/validation";
import Input from "../Input";
import { EmailInputProps } from "./IEmailInputInterface";
import { normalize } from "../../utils/normalize";
import { useTranslation } from "react-i18next";

export const EmailInput: FunctionComponent<EmailInputProps> = ({
  emailAddress,
  style,
  isVerified,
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
  isFocused = false,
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
          value={emailAddress}
          textError={errorMessage}
          onChangeText={(text) => {
            onChange(text);
          }}
          textErrorStyle={styles.textErrorStyle}
          containerStyle={[styles.emailInputMargin, containerStyle]}
          onSubmitEditing={onSubmitEditing}
          keyboardType={keyboardType}
          maxLength={maxLength}
          inputLabel={inputLabel ?? t("Texts.CreateProfile.EmailLabel")}
          inputStyle={[
            { width: "80%", paddingRight: normalize(25) },
            inputStyle,
          ]}
          isReadOnly={isReadOnly}
          textStyle={textStyle}
          ref={ref}
          onBlur={onBlur}
          isFocused={isFocused}
        />
        {!isVerified &&
          emailAddress &&
          Validations.isValidEmail(emailAddress) && (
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

export default EmailInput;
