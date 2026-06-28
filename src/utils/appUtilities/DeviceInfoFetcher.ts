import { useEffect } from "react";
import { getDeviceInfo } from "../deviceInfo";

const DeviceInfoFetcher: React.FC = () => {
  useEffect(() => {
    const fetchDeviceInfo = async () => {
      try {
        const { deviceId, fcmToken } = await getDeviceInfo();
      } catch (error) {
        console.error("Error fetching device info:", error);
      }
    };

    fetchDeviceInfo();
  }, []);

  return null;
};

export default DeviceInfoFetcher;
