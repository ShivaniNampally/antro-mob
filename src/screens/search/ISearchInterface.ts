import { NavigationProp } from "@react-navigation/native";

export interface SearchListItemProps {
  navigation: NavigationProp<any>;
  item: {
    antro_id?: string;
    profile_id: string;
    Profile_Verification?: { is_corporate_ind: boolean };
    company_logo?: string;
    image?: string;
    alias_nn?: string;
    designation?: string;
    company_name?: string;
    phone_number?: string;
    email?: string;
    liked?: boolean;
    likes_count?: number;
    all_comments_count?: number;
    saved?: boolean;
    template_preference?: any;
  };
  handleImagePress: (uri: string, type: string) => void;
  handleProfileLikesAction: () => void;
  handleProfileSaveAction: () => void;
}
