import {
  KeyboardTypeOptions,
  NativeSyntheticEvent,
  StyleProp,
  TextInputFocusEventData,
  TextStyle,
  ViewStyle,
} from "react-native";

export interface InputProps {
  containerStyle?: StyleProp<ViewStyle>;
  inputContainerStyle?: StyleProp<ViewStyle>;
  inputStyle?: StyleProp<TextStyle>;
  textErrorStyle?: StyleProp<TextStyle>;
  textError?: string;
  onFocus?: (e: NativeSyntheticEvent<TextInputFocusEventData>) => void;
  onBlur?: (e: NativeSyntheticEvent<TextInputFocusEventData>) => void;
  maxLength?: number;
  value?: string;
  placeholder?: string;
  keyboardType?: KeyboardTypeOptions | undefined;
  secureTextEntry?: boolean;
  onChangeText?: ((_value: string) => void) | undefined;
  multiline?: boolean;
  numberOfLines?: number;
  disabled?: boolean;
  onSubmitEditing?: () => void;
  inputLabel?: string;
  isReadOnly?: boolean;
  textStyle?:StyleProp<TextStyle>;
  ref?:any;
  isFocused?:any;
}
