import { setDynamicLinkData } from "../redux/reducers/dynamiclinking";
import { store } from "../redux/store";

const deepLink = (link: any) => {
  var regex = /[?&]([^=#]+)=([^&#]*)/g;
  var params: any = {};
  var match;
  while ((match = regex.exec(link?.url))) {
    params[match[1]] = match[2];
  }
  store.dispatch(setDynamicLinkData(params));
};

export default deepLink;
