import React from "react";
import { View, Text, TouchableOpacity } from "react-native";

import { ConfirmationModalProps } from "../ISettingsInterface";
import { ActionSheet } from "../../../components";
import styles from "../styles";
import { appColor } from "../../../constants/colors";

const ConfirmationModal: React.FC<ConfirmationModalProps> = ({
  isOpen,
  onClose,
  title,
  onConfirm,
  confirmLabel,
  cancelLabel,
}) => (
  <ActionSheet isOpen={isOpen} onClose={onClose} >
    <View style={styles.logoutModal}>
      <Text style={styles.title}>{title}</Text>
      <View style={styles.labelView}>
        <TouchableOpacity
          style={{ ...styles.warningBtn, backgroundColor: appColor.white }}
          onPress={onClose}
        >
          <Text style={styles.btnLabel}>{cancelLabel}</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={{ ...styles.warningBtn, backgroundColor: appColor.red }}
          onPress={onConfirm}
        >
          <Text style={{ ...styles.btnLabel, color: appColor.white }}>
            {confirmLabel}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  </ActionSheet>
);

export default ConfirmationModal;
