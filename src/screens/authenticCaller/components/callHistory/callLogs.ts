import { NativeModules, Platform } from "react-native";
import { getCallHistoryAndroid } from "./androidCallLogs";

const { CallLogsModule } = NativeModules;

export const getCallHistory = async () => {
  if (Platform.OS === "android") {
    return await getCallHistoryAndroid();
  } else if (Platform.OS === "ios") {
    try {
      const callLogs = await CallLogsModule.getRecentCalls();
      return callLogs;
    } catch (error) {
      console.error("Error fetching call logs (iOS): ", error);
    }
  }
};
