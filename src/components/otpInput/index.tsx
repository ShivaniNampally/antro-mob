import React, { useRef, useEffect, useState } from "react";
import { View, TextInput, StyleSheet, Keyboard } from "react-native";
import { OTPTextInputProps } from "./IOTPInterface";
import { appColor } from "../../constants/colors";

/**
 * OTPTextInput handles rendering and managing multiple digit input fields
 * for OTP verification. It supports long press delete and fast entry typing.
 */
export const OTPTextInput: React.FC<OTPTextInputProps> = ({
  inputCount = 4,
  containerStyle = {},
  textInputStyle = {},
  handleTextChange = () => {},
  reset = false,
  setReset,
  otpValue = "",
}) => {
  const inputsRef = useRef<TextInput[]>([]);
  const [values, setValues] = useState<string[]>(Array(inputCount).fill(""));

  useEffect(() => {
    if (reset) {
      const cleared = Array(inputCount).fill("");
      setValues(cleared);
      inputsRef.current.forEach((input) => input?.clear());
      Keyboard.dismiss();
      setReset(false);
    }
  }, [reset, inputCount, setReset]);

  useEffect(() => {
    if (otpValue && otpValue.length === inputCount) {
      const splitValues = otpValue.split("");
      setValues(splitValues);
    }
  }, [otpValue, inputCount]);

  const focusNext = (index: number) => {
    if (index < inputCount - 1) {
      inputsRef.current[index + 1]?.focus();
    }
  };

  const focusPrev = (index: number) => {
    if (index > 0) {
      inputsRef.current[index - 1]?.focus();
    }
  };

  const handleChange = (text: string, index: number) => {
    const sanitizedText = text.replace(/[^0-9]/g, "");

    const updatedValues = [...values];

    if (sanitizedText?.length === 1) {
      updatedValues[index] = sanitizedText;
      setValues(updatedValues);
      handleTextChange(updatedValues.join(""));
      focusNext(index);
    } else if (sanitizedText?.length > 1) {
      // Handle paste
      const chars = sanitizedText.slice(0, inputCount).split("");
      chars.forEach((ch, i) => {
        updatedValues[i] = ch;
        inputsRef.current[i]?.setNativeProps({ text: ch });
      });
      setValues(updatedValues);
      handleTextChange(updatedValues.join(""));
      Keyboard.dismiss();
    } else {
      updatedValues[index] = "";
      setValues(updatedValues);
      handleTextChange(updatedValues.join(""));
    }
  };

  const handleKeyPress = (e: any, index: number) => {
    if (e.nativeEvent.key === "Backspace" && values[index] === "") {
      focusPrev(index);
    }
  };
  return (
    <View style={[styles.container, containerStyle]}>
      {Array.from({ length: inputCount }).map((_, i) => (
        <TextInput
          key={i}
          ref={(ref) => {
            if (ref) inputsRef.current[i] = ref;
          }}
          style={[
            styles.textInput,
            textInputStyle,
            {
              borderColor:
                values[i]?.length > 0
                  ? appColor.buttonColor
                  : appColor.secondaryLabel,
            },
          ]}
          value={values[i]}
          onChangeText={(text) => handleChange(text, i)}
          onKeyPress={(e) => handleKeyPress(e, i)}
          keyboardType="number-pad"
          maxLength={1}
          returnKeyType="done"
        />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginVertical: 10,
  },
  textInput: {
    width: 50,
    height: 50,
    borderWidth: 1,
    borderRadius: 8,
    fontSize: 18,
    textAlign: "center",
    backgroundColor: "white",
    color: "black",
  },
});
