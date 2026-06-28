import { StyleProp } from "react-native/Libraries/StyleSheet/StyleSheet";
import { TextStyle } from "react-native/Libraries/StyleSheet/StyleSheetTypes";

export interface CircularProgressProps {
  progress: number;
  size?: number;
  strokeWidth?: number;
  showLabel?: boolean;
  outerCircleColor?: string;
  progressCircleColor?: string;
  labelColor?: string;
  labelStyle?: StyleProp<TextStyle>;
  labelSize?: number;
}
