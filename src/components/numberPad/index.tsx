import React from "react";
import { Text, TouchableOpacity, View } from "react-native";

import { styles } from "./styles";
import { numberPad } from "../../constants/constants";
import { NumberPadProps } from "./INumberPadInterface";

const NumberPad: React.FC<NumberPadProps> = (props: NumberPadProps) => {
  return (
    <View style={styles.keypad}>
      {numberPad.map((row, rowIndex) => (
        <View key={rowIndex} style={styles.row}>
          {row.map((key) =>
            key === "" ? (
              <View key={key} style={styles.key} />
            ) : key === "⌫" ? (
              <TouchableOpacity
                key={key}
                style={styles.key}
                onPress={props.onDelete}
              >
                <Text style={styles.keyText}>{key}</Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                key={key}
                style={styles.key}
                onPress={() => props.onKeyPress(key)}
              >
                <Text style={styles.keyText}>{key}</Text>
              </TouchableOpacity>
            )
          )}
        </View>
      ))}
    </View>
  );
};

export default NumberPad;
