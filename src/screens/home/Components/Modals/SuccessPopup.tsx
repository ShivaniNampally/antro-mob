import React from "react";
import { View } from "react-native";
import { Text } from "../../../../components";
import { Success } from "../../../../assets/svg";
import styles from "../../style";
import Modal from "../../../../components/modal";

interface SuccessPopupProps {
  isModalVisible: boolean;
  message: string;
}

const SuccessPopup: React.FC<SuccessPopupProps> = ({
  isModalVisible,
  message,
}) => {
  return (
    <Modal
      isModalVisible={isModalVisible}
      child={
        <View style={styles.modalView}>
          <Success style={styles.successIcon} />
          <Text style={styles.successMsg}>{message}</Text>
        </View>
      }
    />
  );
};

export default SuccessPopup;
