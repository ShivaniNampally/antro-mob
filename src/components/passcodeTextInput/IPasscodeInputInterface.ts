import { TextInputProps, TextStyle, ViewStyle } from "react-native";

export interface PasscodeInputProps {
  inputCount?: number;
  containerStyle?: ViewStyle;
  textInputStyle?: TextStyle;
  inputCellLength?: number;
  handleTextChange?: (text: string) => void;
  keyboardType?: TextInputProps["keyboardType"];
  reset?: boolean;
  setReset: (value: boolean) => void;
}
