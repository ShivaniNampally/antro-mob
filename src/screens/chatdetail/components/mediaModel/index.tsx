import React from "react";
import {
  Modal,
  TouchableOpacity,
  Text,
  TextInput,
  Image,
  View,
} from "react-native";
import LinearGradient from "react-native-linear-gradient";
import BackIcon from "../../../../assets/svg/back-icon.svg";
import Send from "../../../../assets/svg/send.svg";
import { styles } from "./styles";
import { appColor } from "../../../../constants/colors";
import { formatSize } from "../../../../utils/functions";
import {
  DefaultDocIcon,
  DocIcon,
  PDF,
  PPT,
  XLSIcon,
  XLSX,
} from "../../../../assets/svg";

const getFileIcon = (extension: string) => {
  switch (extension.toLowerCase()) {
    case "pdf":
      return <PDF width={50} height={50} style={styles.iconContainer} />;
    case "doc":
    case "docx":
      return <DocIcon width={50} height={50} style={styles.iconContainer} />;
    case "xlsx":
      return <XLSX width={50} height={50} style={styles.iconContainer} />;
    case "xls":
      return <XLSIcon width={50} height={50} style={styles.iconContainer} />;
    case "ppt":
    case "pptx":
      return <PPT width={50} height={50} style={styles.iconContainer} />;
    default:
      return (
        <DefaultDocIcon width={50} height={50} style={styles.iconContainer} />
      );
  }
};

const MediaModel = ({
  isVisible,
  onClose,
  uri,
  name,
  size,
  type,
  message,
  setMessage,
  handleSend,
  groupName,
}: any) => {
  const fileExtension = name.split(".").pop() || ""; // Get the file extension from the file name

  return (
    <Modal
      visible={isVisible}
      transparent={true}
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose}>
            <BackIcon color={appColor.white} />
          </TouchableOpacity>
          <Text
            style={styles.headerTitle}
            numberOfLines={1}
            ellipsizeMode="tail"
          >
            {name}
          </Text>
        </View>

        <View style={styles.documentInfo}>
          {type === "image" ? (
            <Image
              source={{ uri }}
              style={styles.imagePreview}
              resizeMode="cover"
            />
          ) : (
            <>
              <View style={styles.documentHeader}>
                {getFileIcon(fileExtension)}
                <Text style={styles.documentName}>{name}</Text>
              </View>
              <Text style={styles.documentSize}>{formatSize(size)}</Text>
            </>
          )}
        </View>

        {/* TextInput and Send Button */}
        <View style={styles.messageContainer}>
          <TextInput
            style={styles.textInput}
            placeholder="Type something here..."
            value={message}
            onChangeText={setMessage}
            placeholderTextColor={appColor.white}
            multiline
            cursorColor={appColor.white}
          />
          <LinearGradient
            colors={appColor.gradientBtnColors}
            style={[styles.sendButton]}
          >
            <TouchableOpacity onPress={handleSend}>
              <Send />
            </TouchableOpacity>
          </LinearGradient>
        </View>

        <Text style={styles.groupName} ellipsizeMode="tail" numberOfLines={1}>
          {groupName}
        </Text>
      </View>
    </Modal>
  );
};

export default MediaModel;
