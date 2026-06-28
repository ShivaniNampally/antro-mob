export interface DynamicOTPScreenParams {
  data?: {
    email: string;
    organisation?: string;
  };
  link?: string;
}

// Define the props interface including navigation and route
export interface DynamicOTPScreenProps {
  navigation: any;
  route: {
    params?: DynamicOTPScreenParams;
  };
}
