import React from "react";
import { View, Text, TouchableOpacity, Linking, Alert } from "react-native";
import Modal from "react-native-modal";
import Icon from "react-native-vector-icons/FontAwesome";
import RNMinimizeApp from "react-native-minimize";

const ModalScreen = ({ number, onClose }) => {
  const callNumber = () => {
    Linking.openURL(`tel:${number}`);
  };

  const saveContact = () => {
    // Implement contact saving logic if needed
    Alert.alert("Save contact not implemented yet");
  };

  return (
    <Modal isVisible={true} animationIn="slideInDown">
      <View
        style={{ backgroundColor: "#6b0195", borderRadius: 10, padding: 20 }}
      >
        <TouchableOpacity
          onPress={() => {
            onClose();
            RNMinimizeApp.minimizeApp();
          }}
        >
          <Icon
            name="times"
            size={20}
            color="white"
            style={{ alignSelf: "flex-end" }}
          />
        </TouchableOpacity>

        <Text style={{ color: "white", fontSize: 18, marginBottom: 10 }}>
          Incoming call from: {number}
        </Text>

        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-around",
            marginTop: 20,
          }}
        >
          <TouchableOpacity onPress={callNumber}>
            <Icon name="phone" size={40} color="white" />
            <Text style={{ color: "lightgray", textAlign: "center" }}>
              Call
            </Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={saveContact}>
            <Icon name="save" size={40} color="white" />
            <Text style={{ color: "lightgray", textAlign: "center" }}>
              Save
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

export default ModalScreen;
