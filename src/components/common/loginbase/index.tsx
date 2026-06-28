import React from "react";
import { Keyboard, Text, TouchableWithoutFeedback, View } from "react-native";

import { Loader } from "../../../components";
import { BackIcon } from "../../../assets/svg";
import { styles } from "./styles";
import { LoginBaseProps } from "./ILoginBaseInterface";
import { useSelector } from "react-redux";
import { selectPermissions } from "../../../redux/reducers/permissions";

const LoginBase = ({
  title,
  children,
  loader,
  backButtonPress,
  showBackButton,
}: LoginBaseProps) => {
  const { selectedLanguage } = useSelector(selectPermissions);

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <View style={styles.container}>
        <Loader visible={loader} />
        {showBackButton && (
          <BackIcon
            onPress={backButtonPress}
            style={[
              styles.backIcon,
              selectedLanguage == "ar" && styles.rotatedBackIcon,
            ]}
          />
        )}
        {title && <Text style={styles.txtTitle}>{title}</Text>}
        {children}
      </View>
    </TouchableWithoutFeedback>
  );
};

export default LoginBase;
