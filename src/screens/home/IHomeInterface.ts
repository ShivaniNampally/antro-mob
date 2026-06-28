import { Animated } from "react-native";

export interface HomeProps {
  navigation: any;
  route: any;
}

export interface Profile {
  alias_nn: any;
  profile_id: number;
  name_nn: string;
  image: string;
  designation: string;
  company_name: string;
  email: string;
  phone_number: string;
  Profile_Verification: {
    is_active_profile_ind: boolean;
    is_disabled_ind: boolean;
    is_corporate_ind: boolean;
    is_verified_by_user_ind: boolean;
    is_email_verified_ind: boolean;
    is_phone_verified_ind: boolean;
    is_default_ind: boolean;
  };
  liked: boolean;
  likes_count: number;
  all_comments_count: number;
  completion_percentage: number;
  antro_id: string;
  company_logo: string;
}

export interface QRDetails {
  // Define the structure of QRDetails based on your API response
}

export interface ProfileCardProps {
  profileData: any;
  isProfileFlip: boolean;
  percentage: number;
  opacityAnimation?: Animated.Value;
  qrDetails: any;
  navigation: any;
  handleUserFlipAction: () => void;
  handleToggleLike: (isLiked: boolean) => Promise<void>;
  handleProfileClickOption: () => void;
  setShowProfileModal: (visible: boolean) => void;
  showLike?: boolean;
}
export interface ProfileField {
  key: string;
  name: string;
  optional: boolean;
  type: "string" | "integer";
  value: string | number;
  weightage: number;
}
