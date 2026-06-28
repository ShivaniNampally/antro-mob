import React, { useState, useEffect } from "react";
import { View, Text, TouchableOpacity, Modal } from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { Ionicons } from "@expo/vector-icons";
import { styles } from "./styles";
import { apiService } from "../../api/apiservice";
import { Config as Configuration } from "../../api/config";
import {
  setPasscodeValue,
  updateUserDataField,
} from "../../redux/reducers/login";
import { Toast } from "native-base";
import axios from "axios";
import { handleTokenExpiry } from "../../utils/functions";
import { useNavigation } from "@react-navigation/native";
import { appColor } from "../../constants/colors";
import { useTranslation } from "react-i18next";

interface PasscodeModalProps {
  visible: boolean;
  onClose: () => void;
  onPasscodeSet: (passcode: string) => void;
  modalType: "create" | "update";
}

const PasscodeModal: React.FC<PasscodeModalProps> = ({
  visible,
  onClose,
  onPasscodeSet,
  modalType,
}) => {
  const navigation = useNavigation();
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const { user_data, access, passcodeValue } = useSelector(
    (state: any) => state.login
  );
  const [step, setStep] = useState<"current" | "new" | "confirm">("new");
  const [passcodes, setPasscodes] = useState({
    current: "",
    new: "",
    confirm: "",
  });
  const [error, setError] = useState("");
  const [loader, setLoader] = useState(false);
  const [username, setUsername] = useState(user_data.username);

  useEffect(() => {
    if (visible) {
      fetchUserDetails();
      setStep(modalType === "update" ? "current" : "new");
      setPasscodes({ current: "", new: "", confirm: "" });
      setError("");
    }
  }, [visible, modalType]);
  useEffect(() => {
    const { current, new: newPasscode, confirm } = passcodes;
    if (step === "current" && current.length === 6) {
      handlePasscodeChange(current);
    } else if (step === "new" && newPasscode.length === 6) {
      if (newPasscode === passcodeValue) {
        handleError(
          "New passcode cannot be the same as the current passcode.",
          "new"
        );
      } else {
        setStep("confirm");
        setError("");
      }
    } else if (step === "confirm" && confirm.length === 6) {
      if (newPasscode === confirm) {
        onPasscodeSet(newPasscode);
        onClose();
      } else {
        handleError(
          "Passcodes do not match. Please try again.",
          "new",
          "confirm"
        );
        setStep("new");
      }
    }
  }, [passcodes, step]);
  const fetchUserDetails = async () => {
    setLoader(true);
    await axios({
      url: Configuration.BaseURL + Configuration.EndPoints.FetchUserDetails,
      method: "GET",
      headers: {
        Accept: "application/json",
        "cache-control": "no-cache",
        Authorization: "Bearer " + `${access}`,
      },
    })
      .then((response: any) => {
        setLoader(false);
        if (response.status === 200) {
          const userData = response?.data?.data;
          setUsername(userData?.username);
        }
      })
      .catch((error: any) => {
        setLoader(false);
        if (error?.response?.status == 401) {
          handleTokenExpiry(navigation);
        } else if (error?.response?.status == 400) {
          Toast.show({
            description: JSON.stringify(error?.response?.data?.message),
          });
        } else {
          Toast.show({
            description: t("Texts.Common.ErrorMessage"),
          });
        }
      });
  };

  const handlePasscodeChange = async (current: string) => {
    await apiService
      .post({
        endPoint:
          Configuration.BaseURL + Configuration.EndPoints.VerifyPasscode,
        payload: {
          username: username,
          passcode: current,
        },
      })
      .then((response) => {
        if (response.status === 200) {
          setStep("new");
          setError("");
          dispatch(setPasscodeValue(current));
        }
      })
      .catch((error: any) => {
        handleError(error?.response?.data?.message);
        setPasscodes((prev) => ({
          ...prev,
          current: "",
        }));
        dispatch(
          updateUserDataField({
            field: "is_passcode_enabled_ind",
            value: error?.response?.data?.errors?.is_passcode_enabled_ind,
          })
        );
        if (!error.response.data.errors.is_passcode_enabled_ind) {
          onClose();
          Toast.show({ description: error.response.data.message });
        }
        if (error?.response?.status == 401) {
          handleTokenExpiry(navigation);
        } else if (error?.response?.status == 400) {
          // Toast.show({
          //   description: JSON.stringify(error?.response?.data?.message),
          // });
        } else {
          Toast.show({
            description: t("Texts.Common.ErrorMessage"),
          });
        }
      });
  };
  const handleKeyPress = (key: string) => {
    setError("");
    requestAnimationFrame(() => {
      setPasscodes((prev) => ({
        ...prev,
        [step]: prev[step].length < 6 ? prev[step] + key : prev[step],
      }));
    });
  };

  const handleDelete = () => {
    requestAnimationFrame(() => {
      setPasscodes((prev) => ({
        ...prev,
        [step]: prev[step].slice(0, -1),
      }));
    });
  };

  const handleError = (
    message: string,
    ...fields: ("current" | "new" | "confirm")[]
  ) => {
    setError(message);
    setPasscodes((prev) =>
      fields.reduce((acc, field) => ({ ...acc, [field]: "" }), prev)
    );
  };

  const renderDots = (count: number) =>
    Array(6)
      .fill("")
      .map((_, index) => (
        <View
          key={index}
          style={[styles.dot, { opacity: count > index ? 1 : 0.3 }]}
        />
      ));

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.container}>
        <TouchableOpacity style={styles.closeIcon} onPress={onClose}>
          <Ionicons name="close" size={30} color={appColor.white} />
        </TouchableOpacity>
        <Text style={styles.title}>
          {step === "current"
            ? t("Texts.VerifyCurrentPasscode.SubTitle")
            : step === "new"
            ? t("Texts.NewPasscode.SubTitle")
            : t("Texts.NewPasscode.ConfirmPasscode")}
        </Text>
        {error && <Text style={styles.error}>{error}</Text>}
        <View style={styles.dotsContainer}>
          {renderDots(passcodes[step].length)}
        </View>
        <View style={styles.keypad}>
          {[
            ["1", "2", "3"],
            ["4", "5", "6"],
            ["7", "8", "9"],
            ["", "0", "⌫"],
          ].map((row, rowIndex) => (
            <View key={rowIndex} style={styles.row}>
              {row.map((key) =>
                key === "" ? (
                  <View key={key} style={styles.key} />
                ) : key === "⌫" ? (
                  <TouchableOpacity
                    key={key}
                    style={styles.key}
                    onPress={handleDelete}
                  >
                    <Text style={styles.keyText}>{key}</Text>
                  </TouchableOpacity>
                ) : (
                  <TouchableOpacity
                    key={key}
                    style={styles.key}
                    onPress={() => handleKeyPress(key)}
                  >
                    <Text style={styles.keyText}>{key}</Text>
                  </TouchableOpacity>
                )
              )}
            </View>
          ))}
        </View>
      </View>
    </Modal>
  );
};

export default PasscodeModal;
