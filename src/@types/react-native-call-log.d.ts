declare module "react-native-call-log" {
  export interface CallLogEntry {
    phoneNumber: string;
    name?: string;
    timestamp: string;
    duration: string;
    type: string;
  }

  export default class CallLog {
    static loadAll(params?: object): Promise<CallLogEntry[]>;
  }
}
