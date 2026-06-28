import { NativeStackNavigationProp } from "@react-navigation/native-stack";

export interface OTPScreenProps {
  navigation: NativeStackNavigationProp<any>;
  route: {
    params?: {
      email?: string;
      type?: string;
      accout_exist?: boolean;
      authentication_id?: string;
      basicDetails?: any;
    };
  };
}
