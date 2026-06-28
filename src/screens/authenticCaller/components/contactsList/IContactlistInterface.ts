import { NavigationProp } from "@react-navigation/native";

export interface ContactsListProps {
  searchQuery: string;
  navigation: NavigationProp<any>;
  refresh: boolean;
}

export interface FormattedContact {
  recordID: string;
  displayName: string;
  firstLetter: string;
  profileImage: string | null;
  phoneNumber: string;
}
