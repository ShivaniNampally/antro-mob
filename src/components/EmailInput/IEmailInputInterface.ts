import { StyleProp, TextStyle, ViewStyle } from "react-native";

export interface EmailInputProps {
  emailAddress: string;
  style?: ViewStyle;
  isVerified?: boolean;
  errorMessage?: string;
  placeholder?: string;
  errorMessageStyle?: StyleProp<TextStyle>;
  onVerifyPress: () => void;
  onChange: (emailAddress: string) => void;
  isReadOnly?: boolean;
  onSubmitEditing?: () => void;
  containerStyle?: ViewStyle;
  keyboardType?: any;
  maxLength?: any;
  inputStyle?: any;
  isVerifyDisabled?: boolean;
  textStyle?: any;
  inputLabel?: any;
  ref?: any;
  onBlur?: any;
  onFocus?: any;
  isFocused?: boolean;
}
