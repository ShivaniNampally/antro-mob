import React from "react";
import { Button, Loader } from "../../../components";
import Header from "../../../components/header";
import { View } from "react-native";
import { styles } from "./styles";
import { BaseViewProps } from "./IBaseViewInterface";

const BaseView = ({
  children,
  loader,
  title,
  bottomButton,
  buttonTitle = "",
  buttonDisabled,
  buttonPress,
  onBackButtonPress,
}: BaseViewProps) => {
  return (
    <View style={styles.container}>
      <Loader visible={loader} onRequestClose={undefined} />
      <Header
        screenName={title}
        showBackArrow
        onPressBack={onBackButtonPress}
      />
      <View style={styles.childview}>{children}</View>
      {bottomButton && (
        <View style={styles.view}>
          <Button
            text={buttonTitle}
            disabled={buttonDisabled}
            onPress={buttonPress}
          />
        </View>
      )}
    </View>
  );
};

export default BaseView;
