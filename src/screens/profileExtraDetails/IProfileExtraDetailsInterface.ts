import { NativeStackNavigationProp } from "@react-navigation/native-stack";

export interface TextInputProps {
  label: string;
  placeholder: string;
  value: string;
  onChangeText: (text: string) => void;
  error?: boolean;
  maxLength?: number;
  keyboardType?: "default" | "number-pad" | "email-address" | "phone-pad";
  editable?: boolean;
}

export interface ProfileExtraDetailsProps {
  navigation: NativeStackNavigationProp<any>;
  route: {
    params?: {
      profileInfo: any;
      profileDetails: any;
      from: string;
    };
  };
}
