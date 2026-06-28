import { TextStyle, ViewStyle } from "react-native";

export interface IHeaderProps {
  showBackArrow?: boolean;
  screenName?: string;
  onPressBack?: () => void;
  headerRightContent?: JSX.Element;
  style?: ViewStyle;
  screenType?: boolean;
  titleStyle?: TextStyle;
  backIconColor?: boolean;
}
