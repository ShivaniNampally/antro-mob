import { NavigationProp, RouteProp } from "@react-navigation/native";

export interface AddressBookRouteParams {
  basicDetails?: any;
  isDynamic?: boolean;
  identificationDetails?: any;
  comingFrom?: string;
}

export interface AddressBookProps {
  navigation: NavigationProp<any>;
  route: RouteProp<{ params: AddressBookRouteParams }, "params">;
}
