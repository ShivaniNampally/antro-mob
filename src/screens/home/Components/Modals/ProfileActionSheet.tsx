import React from "react";
import { TouchableOpacity, View } from "react-native";
import { Divider } from "native-base";

import { ActionSheet, Text } from "../../../../components";
import { AddressCard, Edit1, Close_New } from "../../../../assets/svg";
import styles from "../../style";
import { appColor } from "../../../../constants/colors";
import { SCREEN_NAMES } from "../../../../constants";
import { useTranslation } from "react-i18next";

interface ProfileActionSheetProps {
  isOpen: boolean;
  onClose: () => void;
  navigation: any;
  activeProfile: any;
  editProfileHandler: () => void;
}

const ProfileActionSheet: React.FC<ProfileActionSheetProps> = ({
  isOpen,
  onClose,
  navigation,
  activeProfile,
  editProfileHandler,
}) => {
  const { t } = useTranslation();
  return (
    <ActionSheet isOpen={isOpen} onClose={onClose}>
      <View style={styles.bottomSheetMainView}>
        <View style={[styles.bottomSheetRow, { justifyContent: "flex-end" }]}>
          <TouchableOpacity onPress={onClose}>
            <Close_New />
          </TouchableOpacity>
        </View>
        <TouchableOpacity
          style={styles.bottomSheetRow}
          onPress={() => navigation.navigate(SCREEN_NAMES.addressBook)}
        >
          <AddressCard />
          <Text style={styles.bottomSheetText}>
            {t("Texts.SideMenu.AddressBook")}
          </Text>
        </TouchableOpacity>
        {!activeProfile?.Profile_Verification?.is_disabled_ind &&
        !activeProfile?.Profile_Verification?.is_corporate_ind ? (
          <TouchableOpacity
            style={styles.bottomSheetRow}
            onPress={editProfileHandler}
          >
            <Edit1 />
            <Text style={styles.bottomSheetText}>
              {t("Texts.Home.UpdateProfile")}
            </Text>
          </TouchableOpacity>
        ) : null}
        <Divider bg={appColor.profileCardBorder} style={styles.profileCard} />
        <View style={styles.cancelTextView}>
          <TouchableOpacity onPress={onClose}>
            <Text style={styles.canceltext}>{t("Texts.Home.Cancel")}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ActionSheet>
  );
};

export default ProfileActionSheet;
