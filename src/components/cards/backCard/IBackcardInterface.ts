import { ViewStyle } from "react-native";

export interface BackCardProps {
  userName: string;
  qrDetails: string;
  handleUserFlipAction: () => void;
  cardStyle?: ViewStyle;
  itemDetails?: any;
}
