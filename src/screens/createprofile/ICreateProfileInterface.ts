export interface RouteParams {}

// Interface for component props
export interface CreateProfileProps {
  navigation: any;
  route: { params?: RouteParams };
}

// Interface for User Image
export interface UserImage {
  uri: string;
  fileName: string;
  type: string;
}
