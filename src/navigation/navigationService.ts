import { CommonActions, StackActions } from "@react-navigation/native";

let navigator: { dispatch: (arg0: CommonActions.Action) => void };

function setTopLevelNavigator(navigatorRef: any) {
  navigator = navigatorRef;
}

function navigate(routeName: string, routeParams?: any) {
  navigator.dispatch(
    CommonActions.navigate({
      name: routeName,
      params: routeParams,
    })
  );
}

function reset(routeName: string, routeParams?: any) {
  navigator.dispatch(
    CommonActions.reset({
      index: 0,
      routes: [{ name: routeName, params: routeParams }],
    })
  );
}

function goBack() {
  navigator.dispatch(CommonActions.goBack());
}

export default { navigate, reset, goBack, setTopLevelNavigator };
