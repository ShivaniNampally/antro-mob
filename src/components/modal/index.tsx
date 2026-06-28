import * as React from "react";
import ReactNativeModal from "react-native-modal";

import IModalProps from "./IModalInterface";

const Modal = (props: IModalProps) => {
  return (
    <ReactNativeModal
      isVisible={props?.isModalVisible}
      animationIn={"fadeIn"}
      onBackButtonPress={props?.backPress}
    >
      {props?.child}
    </ReactNativeModal>
  );
};

export default Modal;
