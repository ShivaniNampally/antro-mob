import React from "react";
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
} from "react-native";
import { normalize } from "../../utils/normalize";

const { width } = Dimensions.get("window");

type Props = {
  visible: boolean;
  onClose: () => void;
  callerName?: string;
  callerNumber?: string;
};

const IncomingCallModal: React.FC<Props> = ({
  visible,
  onClose,
  callerName,
  callerNumber,
}) => {
  return (
    <Modal transparent visible={visible} animationType="slide">
      <View style={styles.overlay}>
        <View style={styles.modal}>
          <Text style={styles.title}>Incoming Call</Text>
          <Text style={styles.caller}>{callerName || "Unknown Caller"}</Text>
          <Text style={styles.caller}>{callerNumber || ""}</Text>
          <TouchableOpacity style={styles.button} onPress={onClose}>
            <Text style={styles.buttonText}>Dismiss</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    alignItems: "center",
  },
  modal: {
    width: width - 60,
    backgroundColor: "white",
    padding: normalize(20),
    borderRadius: normalize(10),
    alignItems: "center",
  },
  title: {
    fontSize: normalize(18),
    fontWeight: "bold",
  },
  caller: {
    fontSize: normalize(16),
    marginTop: normalize(8),
  },
  button: {
    marginTop: normalize(20),
    paddingVertical: normalize(10),
    paddingHorizontal: normalize(25),
    backgroundColor: "#ff4444",
    borderRadius: normalize(5),
  },
  buttonText: {
    color: "white",
    fontSize: normalize(16),
  },
});

export default IncomingCallModal;
