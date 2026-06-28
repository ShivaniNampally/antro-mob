import React, { useEffect, useRef } from "react";
import { DeviceEventEmitter } from "react-native";
import { useDispatch } from "react-redux";
import { showProfileRequestModal } from "../../redux/reducers/login";
import { apiService } from "../../api/apiservice";
import { Config } from "../../api/config";

const NativeNotificationHandler: React.FC = () => {
  const dispatch = useDispatch();
  const shownRequestsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    const handleProfileRequestNotification = async (notificationData: any) => {
      console.log("🛰️ [NativeNotificationHandler] Event received:", notificationData);

      const verificationId =
        notificationData?.verification_id ?? notificationData?.verificationId;
      if (!verificationId) {
        console.warn("⚠️ No verification_id found in:", notificationData);
        return;
      }

      if (shownRequestsRef.current.has(String(verificationId))) {
        console.log("🔁 Duplicate ignored for:", verificationId);
        return;
      }

      console.log("🌐 Fetching pending list from API...");
      try {
        const response = await apiService.get({
          endPoint: `${Config.BaseURL}${Config.EndPoints.GetPendingList}`,
          withCredentials: true,
        });

        console.log("📊 API response status:", response?.status);
        console.log("📦 API raw data:", response?.data);

        if (response?.status === 200 && response?.data?.data) {
          const requestData = response.data.data.find(
            (request: any) =>
              String(request.verification_id) === String(verificationId)
          );

          if (requestData) {
            console.log("✅ Matched verification_id, showing modal:", requestData);
            shownRequestsRef.current.add(String(verificationId));
            dispatch(showProfileRequestModal(requestData));
          } else {
            console.warn("❌ No matching request found in pending list for:", verificationId);
          }
        } else {
          console.warn("🚫 Unexpected API structure:", response);
        }
      } catch (error) {
        console.error("💥 Error fetching pending list or showing modal:", error);
      }
    };

    console.log("🧩 [NativeNotificationHandler] Registering listener...");
    const subscription = DeviceEventEmitter.addListener(
      "ProfileRequestNotification",
      handleProfileRequestNotification
    );

    return () => {
      console.log("🧩 [NativeNotificationHandler] Listener removed.");
      subscription.remove();
    };
  }, [dispatch]);

  return null;
};

export default NativeNotificationHandler;
