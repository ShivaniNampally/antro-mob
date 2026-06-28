import CallLog from "react-native-call-log";
import { requestCallLogPermissions } from "./permissions";

export const getCallHistoryAndroid = async () => {
  const hasPermission = await requestCallLogPermissions();
  if (!hasPermission) {
    return [];
  }

  try {
    const logs = await CallLog.load(200);
    return logs;
  } catch (error) {
    return [];
  }
};
