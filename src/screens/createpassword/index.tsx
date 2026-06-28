import React, { useEffect, useState } from "react";
import { Modal, View, TextInput, TouchableOpacity } from "react-native";
import { Toast } from "native-base";
import { useDispatch } from "react-redux";
import Icon from "react-native-vector-icons/FontAwesome5";

import { Button, Text } from "../../components";
import { apiService } from "../../api/apiservice";
import { Config as Configuration } from "../../api/config";
import { setUserData } from "../../redux/reducers/login";
import { appColor } from "../../constants/colors";
import { styles } from "./styles";
import { handleTokenExpiry } from "../../utils/functions";
import { useNavigation } from "@react-navigation/native";
import { useTranslation } from "react-i18next";

type CreatePasswordProps = {
  isOpen: boolean;
  onClose: () => void;
  onPasscodeSet: (password: string) => void;
  mode: "create";
};

const CreatePassword: React.FC<CreatePasswordProps> = ({
  isOpen,
  onClose,
  onPasscodeSet,
  mode,
}) => {
  const dispatch = useDispatch();
  const { t } = useTranslation();
  const navigation = useNavigation();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [confirmPasswordError, setConfirmPasswordError] = useState("");
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [confirmPasswordVisible, setConfirmPasswordVisible] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    if (!isOpen) {
      clearFields();
    }
  }, [isOpen]);
  const clearFields = () => {
    setPassword("");
    setConfirmPassword("");
    setPasswordError("");
    setConfirmPasswordError("");
  };

  const validatePassword = (password: string) => {
    const regex =
      /^(?!.*\s)(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*(),.?":{}|<>])[A-Za-z\d!@#$%^&*(),.?":{}|<>]{8,}$/;

    return regex.test(password);
  };
  const validateConfirmPassword = (pass: string, confirm: string) => {
    if (!confirm) {
      setConfirmPasswordError("");
      return;
    }
    if (pass !== confirm) {
      setConfirmPasswordError("Passwords do not match.");
    } else {
      setConfirmPasswordError("");
    }
  };

  const handlePasswordChange = (text: string) => {
    setPassword(text);
    setError("");

    const regex =
      /^(?!.*\s)(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*(),.?":{}|<>])[A-Za-z\d!@#$%^&*(),.?":{}|<>]{8,}$/;

    if (text.length === 0) {
      setPasswordError("");
    } else if (!regex.test(text)) {
      setPasswordError(
        "Password must be at least 8 characters, include 1 uppercase letter, 1 number, 1 special character, and no spaces."
      );
    } else {
      setPasswordError("");
    }

    validateConfirmPassword(text, confirmPassword); 
  };

  const handleConfirmPasswordChange = (text: string) => {
    setConfirmPassword(text);
    validateConfirmPassword(password, text); 
  };

  const handleClose = () => {
    setError("");
    onClose();
  };
  const isPasswordValid = validatePassword(password);
  const doPasswordsMatch = password === confirmPassword;
  const isFormValid = isPasswordValid && doPasswordsMatch;

  const handleSubmit = async () => {
    await apiService
      .post({
        endPoint:
          Configuration.BaseURL + Configuration.EndPoints.CreatePassword,
        payload: {
          new_password: password,
          confirm_password: confirmPassword,
        },
        withCredentials: true,
      })
      .then((response) => {
        if (response?.status === 200) {
          dispatch(setUserData(response?.data?.data?.user_data));
          onPasscodeSet(password);
          onClose();
          clearFields();
          Toast.show({ description: "Password Created Successfully" });
        }
      })
      .catch((error: any) => {
        setError(error?.response?.data?.message);
        if (error?.response?.status == 401) {
          handleTokenExpiry(navigation);
        } else if (error?.response?.status == 400) {
          setError(error?.response?.data?.message);
        } else {
          setError(t("Texts.Common.ErrorMessage"));
        }
      });
  };

  return (
    <Modal
      visible={isOpen}
      onRequestClose={handleClose}
      transparent={true}
      animationType="slide"
    >
      <View style={styles.modalContainer}>
        <View style={styles.modalContent}>
          <Text style={styles.title}>
            {t("Texts.CreatePassword.CreatePassword")}
          </Text>
          <Text style={styles.info}>
            {t("Texts.CreatePassword.CreateDescription")}
          </Text>

          <View style={styles.inputContainer}>
            <TextInput
              placeholder="New Password"
              value={password}
              onChangeText={handlePasswordChange}
              secureTextEntry={!passwordVisible}
              style={styles.input}
              placeholderTextColor={appColor.greyText}
              contextMenuHidden={true}
              maxLength={15}
            />
            <TouchableOpacity
              style={styles.eyeIcon}
              onPress={() => setPasswordVisible(!passwordVisible)}
            >
              <Icon
                name={passwordVisible ? "eye" : "eye-slash"}
                size={18}
                color={appColor.greyText}
              />
            </TouchableOpacity>
          </View>
          {passwordError ? (
            <Text style={styles.error}>{passwordError}</Text>
          ) : null}

          <View style={styles.inputContainer}>
            <TextInput
              placeholder="Confirm Password"
              value={confirmPassword}
              onChangeText={handleConfirmPasswordChange}
              secureTextEntry={!confirmPasswordVisible}
              style={styles.input}
              placeholderTextColor={appColor.greyText}
              contextMenuHidden={true}
              maxLength={15}
            />
            <TouchableOpacity
              style={styles.eyeIcon}
              onPress={() => setConfirmPasswordVisible(!confirmPasswordVisible)}
            >
              <Icon
                name={confirmPasswordVisible ? "eye" : "eye-slash"}
                size={18}
                color={appColor.greyText}
              />
            </TouchableOpacity>
          </View>
          {confirmPasswordError ? (
            <Text style={styles.error}>{confirmPasswordError}</Text>
          ) : null}

          <Button
            text="Create"
            onPress={handleSubmit}
            disabled={!isFormValid}
          />
          <Button
            text="Cancel"
            onPress={handleClose}
            style={styles.cancelButton}
          />
          {error ? <Text style={styles.error}>{error}</Text> : null}
        </View>
      </View>
    </Modal>
  );
};

export default CreatePassword;
