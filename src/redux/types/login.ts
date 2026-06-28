export const KEY = "login";

export interface ILogin {
  access: string;
  data: string;
  is_staff: boolean;
  refresh: string;
  user_data: any;
  initialRoute: string;
  activeTab: number;
  activeProfile: any;
  isLoggedIn: boolean;
  loginDetails?: any;
  verification_pending?: boolean;
  passcodeValue: any;
  passwordValue: any;
  isUserLoggedOut: boolean;
  incomingNumber:any
  showProfileRequestModal:boolean
  profileRequestData:any
}
