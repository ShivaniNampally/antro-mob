import React, {
  useState,
  useRef,
  FunctionComponent,
  useLayoutEffect,
} from "react";
import {
  View,
  TextInput,
  NativeSyntheticEvent,
  TextInputKeyPressEventData,
} from "react-native";
import { styles } from "./styles";
import { PasscodeInputProps } from "./IPasscodeInputInterface";

const PasscodeTextInput: FunctionComponent<PasscodeInputProps> = ({
  inputCount = 6,
  containerStyle = {},
  textInputStyle = {},
  inputCellLength = 1,
  handleTextChange = () => {},
  keyboardType = "number-pad",
  reset = false,
  setReset,
}) => {
  const initialOtpText = Array(inputCount).fill("");
  const [otpText, setOtpText] = useState<string[]>(initialOtpText);
  const inputs = useRef<TextInput[]>([]);

  const onTextChange = (text: string, index: number) => {
    const updatedOtpText = [...otpText];
    updatedOtpText[index] = text;
    setOtpText(updatedOtpText);
    handleTextChange(updatedOtpText.join(""));

    if (text.length === inputCellLength && index !== inputCount - 1) {
      inputs.current[index + 1]?.focus();
    }
  };

  const onKeyPress = (
    e: NativeSyntheticEvent<TextInputKeyPressEventData>,
    index: number
  ) => {
    if (e.nativeEvent.key === "Backspace") {
      if (otpText[index].length === 0 && index !== 0) {
        if (otpText[index - 1]?.length > 0) {
          const updatedOtpText = [...otpText];
          updatedOtpText[index - 1] = updatedOtpText[index - 1]?.slice(0, -1);
          setOtpText(updatedOtpText);
          inputs.current[index - 1]?.focus();
        } else {
          inputs.current[index - 1]?.focus();
        }
      }
    }
  };

  useLayoutEffect(() => {
    if (reset) {
      setOtpText(initialOtpText);
      inputs.current[0]?.focus();
      setReset(false);
    }
  }, [reset, initialOtpText, setReset]);

  return (
    <View style={[styles.container, containerStyle]}>
      {otpText.map((_, index) => (
        <TextInput
          key={index}
          ref={(ref) => {
            if (ref) {
              inputs.current[index] = ref;
            }
          }}
          autoCorrect={false}
          keyboardType={keyboardType}
          autoFocus={index === 0}
          value={otpText[index]}
          style={[
            styles.textInput,
            textInputStyle,
            otpText[index].length > 0 && styles.filledDot,
          ]}
          maxLength={inputCellLength}
          onChangeText={(text) => onTextChange(text, index)}
          onKeyPress={(e) => onKeyPress(e, index)}
        />
      ))}
    </View>
  );
};

export default PasscodeTextInput;
