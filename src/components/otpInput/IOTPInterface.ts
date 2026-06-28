export interface OTPTextInputProps {
  inputCount?: number;
  containerStyle?: any;
  textInputStyle?: any;
  inputCellLength?: number;
  handleTextChange?: (text: string) => void;
  inputStyle?: any;
  keyboardType?: string;
  reset?: boolean;
  setReset?: any;
  otpValue?: string;
}
