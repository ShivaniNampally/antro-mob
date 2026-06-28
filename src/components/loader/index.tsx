import React from "react";
import { ActivityIndicator, Modal } from "react-native";
import Box from "../box";
import { LoaderProps } from "./ILoaderInterface";
import { appColor } from "../../constants/colors";

const Loader = ({ visible, onRequestClose }: LoaderProps) => {
  return (
    <Modal visible={visible} onRequestClose={onRequestClose} transparent>
      <Box
        flex={1}
        justifyContent={"center"}
        alignItems={"center"}
        bg={"rgba(0, 0, 0, 0.4)"}
      >
        <ActivityIndicator size={"large"} color={appColor.primary_new} />
      </Box>
    </Modal>
  );
};

export default Loader;
