import { GestureResponderEvent } from "react-native";

export interface NumberPadProps {
  onKeyPress: (key: string) => void;
  onDelete: (event: GestureResponderEvent) => void;
}
