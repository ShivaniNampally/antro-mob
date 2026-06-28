import { TextStyle, ViewStyle } from "react-native";

export interface ButtonProps {
  text: string;
  style?: ViewStyle;
  textStyle?: TextStyle;
  onPress?: () => void;
  icon?: JSX.Element;
  disabled?: boolean;
  secondary?: boolean;
  loader?: boolean;
}
