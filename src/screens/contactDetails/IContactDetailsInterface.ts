import { NavigationProp } from "@react-navigation/native";

export interface ContactDetailsProps {
  navigation: NavigationProp<any>;
}
export interface CallHistoryItem {
  id: string;
  time: string;
  type: "INCOMING" | "OUTGOING" | "MISSED";
  duration?: string;
  timestamp?: string;
  phoneNumber: string;
}

export interface Contact {
  displayName?: string;
  phoneNumber: string;
  profileImage?: string;
}
