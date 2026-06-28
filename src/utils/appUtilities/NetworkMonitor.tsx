import React, { useEffect, useState } from "react";
import NetInfo, { NetInfoState } from "@react-native-community/netinfo";
import OfflineNotice from "../../screens/offlineNotice";

/**
 * Component to monitor network connectivity.
 *
 * @component
 * @example
 * return <NetworkMonitor />
 *
 * @returns {JSX.Element} Offline notice component if network is disconnected.
 */
const NetworkMonitor: React.FC = () => {
  const [isOffline, setIsOffline] = useState(false);

  useEffect(() => {
    const handleNetworkChange = (state: NetInfoState) => {
      setIsOffline(!state.isConnected);
    };
    const unsubscribe = NetInfo.addEventListener(handleNetworkChange);
    NetInfo.fetch().then(handleNetworkChange);

    return () => unsubscribe();
  }, []);

  return isOffline ? <OfflineNotice /> : null;
};

export default NetworkMonitor;
