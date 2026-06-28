import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { ActionSheet } from "../../../../components";
import styles from "../../styles";
import { appColor } from "../../../../constants/colors";
import { useTranslation } from "react-i18next";

const DeleteConfirmationModal: React.FC<{
  isVisible: boolean;
  profileName: string;
  onClose: () => void;
  onConfirm: () => void;
}> = ({ isVisible, profileName, onClose, onConfirm }) => {
  const { t } = useTranslation();
  return (
    <ActionSheet isOpen={isVisible} onClose={onClose}>
      <View style={styles.logoutModal}>
        <Text style={styles.title}>
          {`${t("Texts.AddressBook.RemoveProfile")} "${profileName}" ${t(
            "Texts.AddressBook.RemoveLabel"
          )}`}
        </Text>
        <View style={styles.labelView}>
          <TouchableOpacity
            onPress={onClose}
            style={{ ...styles.warningBtn, backgroundColor: appColor.white }}
          >
            <Text style={styles.btnLabel}>{t("Texts.SideMenu.No")}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={onConfirm}
            style={{ ...styles.warningBtn, backgroundColor: appColor.red }}
          >
            <Text style={{ ...styles.btnLabel, color: appColor.white }}>
              {t("Texts.SideMenu.Yes")}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </ActionSheet>
  );
};

export default DeleteConfirmationModal;
