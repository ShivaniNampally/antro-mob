export interface RouteParams {
  basicDetails?: any;
  isDynamic?: boolean;
  identificationDetails?: any;
  comingFrom?: string;
  link?: string;
  id?: string;
  corp_login?: boolean;
  selfieUri?: string; // URI from native camera activity
}

export interface CameraScreenProps {
  navigation: any;
  route: { params: RouteParams };
}