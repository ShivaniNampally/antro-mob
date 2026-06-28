import React from "react";
import { Text, View } from "react-native";
import MaskedView from "@react-native-masked-view/masked-view";
import LinearGradient from "react-native-linear-gradient";
import { GradientTextProps } from "./IGradientTextInterface";

const GradientText = ({
  colors,
  style,
  children,
  ...rest
}: GradientTextProps) => {
  return (
    <MaskedView
      maskElement={
        <Text {...rest} style={style}>
          {children}
        </Text>
      }
    >
      <LinearGradient
        colors={colors}
        start={{ x: 1, y: 0.5 }}
        end={{ x: 0, y: 0.5 }}
      >
        <View>
          <Text {...rest} style={[style, { opacity: 0 }]}>
            {children}
          </Text>
        </View>
      </LinearGradient>
    </MaskedView>
  );
};

export default GradientText;
