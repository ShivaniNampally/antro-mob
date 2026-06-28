import { TextStyle, ViewStyle } from "react-native";

export interface CustomHeaderProps {
  groupName: string;
  onBackPress: () => void;
  groupImage: string;
  chatGroupId: string;
  navigation: any;
  viewStyle?: ViewStyle;
  members?: any;
}
