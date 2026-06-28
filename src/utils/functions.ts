import axios from "axios";
import navigationService from "../navigation/navigationService";
import { useTranslation } from "react-i18next";
import moment from "moment";

// local
import { SCREEN_NAMES } from "../constants";
import { clearAuthenticationSlice } from "../redux/reducers/authentication";
import { clearDynamicLinkSlice } from "../redux/reducers/dynamiclinking";
import {
  clearLoginSlice,
  setAccessToken,
  setInitialRoute,
  setIsUserLoggedOut,
} from "../redux/reducers/login";
import { store } from "../redux/store";
import { Config } from "../api/config";
import { apiService } from "../api/apiservice";
import { colors } from "../constants/constants";

/**
 * Handles token expiry by attempting to refresh the token.
 * If refresh fails, checks if the account exists and navigates accordingly.
 */
export const handleTokenExpiry = async (navigation: any) => {
  const { user_data } = store.getState().login;
  try {
    const result = await axios({
      method: "post",
      url: `${Config.BaseURL}${Config.EndPoints.RefreshToken}`,
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      data: {
        refresh: `${store.getState().login.refresh}`,
      },
    });
    if (result?.status === 200) {
      store.dispatch(setAccessToken(result?.data?.data?.access));
      navigationService.navigate(SCREEN_NAMES.home);
    }
  } catch (err: any) {
    if (err?.response?.status == 401) {
      await apiService
        .post({
          endPoint: `${Config.BaseURL}${Config.EndPoints.accountExist}`,
          payload: { username: user_data?.username },
          withCredentials: false,
        })
        .then((response: any) => {
          if (response?.status === 200) {
            if (response?.data?.data?.exists) {
              if (
                user_data.is_password_save_ind ||
                (user_data.is_passcode_save_ind &&
                  user_data.is_passcode_enabled_ind)
              ) {
                store.dispatch(setIsUserLoggedOut(true));
                navigationService.navigate(SCREEN_NAMES.sessionScreen);
                return;
              }
              resetNavigationFlow();
            }
          }
        })
        .catch(() => {
          resetNavigationFlow();
        });
    }
  }
};

/**
 * Resets the navigation flow and clears login session.
 */
export const resetNavigationFlow = async () => {
  clearReduxSlices();
  store.dispatch(setInitialRoute(SCREEN_NAMES.login));
};

/**
 * Clears all authentication-related Redux slices to reset user session.
 */
export const clearReduxSlices = () => {
  store.dispatch(clearLoginSlice());
  store.dispatch(clearAuthenticationSlice());
  store.dispatch(clearDynamicLinkSlice());
};

/**
 * Masks email or phone numbers for privacy and security.
 * @param text - The email or phone number.
 * @param type - Either "email" or "phone".
 * @returns Masked email or phone number.
 */
export const maskEmailOrPhone = (text: string, type: string) => {
  if (type === "email") {
    const emailRegex = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/;
    if (emailRegex.test(text)) {
      const [username, domain] = text.split("@");
      const maskedUsername =
        username.length > 1 ? username[0] + "****" : username[0] + "*";
      return `${maskedUsername}@${domain}`;
    }
  } else if (type === "phone") {
    const strippedPhone = text.replace(/^(\+?\d{1,3})?(\d{10})$/, "$2");
    const phoneRegex = /^\d{10}$/;
    if (phoneRegex.test(strippedPhone)) {
      return strippedPhone.replace(/.(?=.{4})/g, "*");
    }
  }
  return text;
};

/**
 * Extracts the file extension from a URL.
 * @param url - The URL of the file.
 * @returns The file extension (e.g., "jpg", "pdf").
 */
export const getUrlExtension = (url: any) => {
  return url.split(/[#?]/)[0].split(".").pop().trim();
};

/**
 * Converts a byte value to a human-readable format (KB, MB, GB).
 * @param bytes - The size in bytes.
 * @returns Formatted size string.
 */
export const formatBytes = (bytes: any) => {
  const marker = 1024;
  const decimal = 3;
  if (bytes < marker) return bytes + " Bytes";
  else if (bytes < marker * marker)
    return (bytes / marker).toFixed(decimal) + " KB";
  else if (bytes < marker * marker * marker)
    return (bytes / (marker * marker)).toFixed(decimal) + " MB";
  else return (bytes / (marker * marker * marker)).toFixed(decimal) + " GB";
};

/**
 * Extracts latitude and longitude from a "POINT (lat lon)" string.
 * @param str - The POINT string.
 * @returns Object with latitude and longitude or null if invalid.
 */
export const extractLatLong = (str: any) => {
  const regex = /POINT\s*\(([^)]+)\)/;
  const match = str.match(regex);
  if (match) {
    const [latitude, longitude] = match[1].split(" ").map(Number);
    return { latitude, longitude };
  }
  return null;
};

/**
 * Formats a timestamp to AM/PM format.
 * @param str - The string for validation.
 * @returns Formatted latitude and longitude.
 */
export const extractLatLongString = (str: any) => {
  const regex = /POINT\s*\(([^)]+)\)/;
  const match = str.match(regex);

  if (match) {
    const [latitude, longitude] = match[1].split(" ");
    return `${latitude}, ${longitude}`;
  }

  return null;
};

/**
 * Formats a timestamp to AM/PM format.
 * @param timestamp - The timestamp string.
 * @returns Formatted time string.
 */
export function formatTimeToAMPM(timestamp: string): string {
  if (timestamp == null || timestamp == "") {
    return "";
  }

  try {
    const cleanTimestamp = timestamp.includes(".")
      ? timestamp.split(".")[0] + "Z"
      : timestamp;
    const date = new Date(cleanTimestamp);
    if (isNaN(date.getTime())) return "";
    return new Intl.DateTimeFormat("en-IN", {
      hour: "numeric",
      minute: "numeric",
      hour12: true,
    }).format(date);
  } catch {
    return "";
  }
}

/**
 * Formats a event date and time in format.
 * @param timestamp - The timestamp string.
 * @returns Formatted time string.
 */
export function formatEventsDateTime(timestamp: string | null | undefined): {
  day: string;
  month: string;
  year: string;
} {
  if (timestamp == null || timestamp == "") {
    return { day: "", month: "", year: "" };
  }
  const date = new Date(timestamp);
  if (isNaN(date.getTime())) {
    console.error("Invalid time");
    return { day: "", month: "", year: "" };
  }
  const day = date.getDate().toString();
  const month = date.toLocaleString("default", { month: "long" });
  const year = date.getFullYear().toString();
  return { day, month, year };
}

/**
 * Formats a size provided in parameter.
 * @param size - The size number.
 * @returns calculated size after formatting.
 */
export const formatSize = (size: number) => {
  if (size < 1024) {
    return `${size} B`;
  } else if (size < 1024 * 1024) {
    return `${(size / 1024).toFixed(2)} KB`;
  } else if (size < 1024 * 1024 * 1024) {
    return `${(size / (1024 * 1024)).toFixed(2)} MB`;
  } else {
    return `${(size / (1024 * 1024 * 1024)).toFixed(2)} GB`;
  }
};

/**
 * Formats a timestamp to AM/PM format.
 * @returns safe translation value.
 */
export const useSafeTranslation = () => {
  const { t } = useTranslation();
  return (key: any | string | string[], defaultValue = "") => {
    try {
      return t(key) || defaultValue;
    } catch (error) {
      console.error(`Translation error: ${key}`, error);
      return defaultValue;
    }
  };
};

/**
 * Generates a color map for a list of numbers to assign unique colors.
 * @param numbers - List of phone numbers.
 * @returns Object mapping numbers to random colors.
 */
export const generateColorMap = (numbers: string[]) => {
  return numbers.reduce((acc, num) => {
    acc[num] = colors[Math.floor(Math.random() * colors.length)];
    return acc;
  }, {} as Record<string, string>);
};

/**
 * Normalizes phone numbers by removing non-digit characters.
 * @param phoneNumber - The phone number string.
 * @returns Normalized phone number.
 */
export const normalizePhoneNumber = (phoneNumber: string): string => {
  return phoneNumber?.replace(/\D/g, "");
};

/**
 * Formats a date label to show "Today", "Yesterday", or a formatted date.
 * @param dateString - The date string.
 * @returns Formatted date label.
 */
export const formatDateLabel = (dateString: string) => {
  const date = new Date(dateString);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);

  if (date.toDateString() === today.toDateString()) return "Today";
  if (date.toDateString() === yesterday.toDateString()) return "Yesterday";
  return `${date.getDate()} ${date.toLocaleString("default", {
    month: "short",
  })} ${date.getFullYear()}`;
};

/**
 * Converts a timestamp to a relative "time ago" format.
 * @param createdDate - The date to be formatted.
 * @returns String representing time since the date.
 */
export const timeAgo = (createdDate: any) => {
  const now: any = new Date();
  const createdTime: any = new Date(createdDate);
  const diffInSeconds = Math.floor((now - createdTime) / 1000);
  const hours = Math.floor(diffInSeconds / 3600);
  const minutes = Math.floor((diffInSeconds % 3600) / 60);
  const days = Math.floor(diffInSeconds / (3600 * 24));

  if (days > 0) return `${days} day${days > 1 ? "s" : ""} ago`;
  if (hours > 0) return `${hours} hour${hours > 1 ? "s" : ""} ago`;
  if (minutes > 0) return `${minutes} minute${minutes > 1 ? "s" : ""} ago`;
  return "Just now";
};

/**
 * Converts a timestamp to a relative "time ago" format.
 * @param notification - notification object.
 * @param navigation - navigation object.
 * @returns Navigates to specific screen based on the notification type
 */
export const navigateToNotificationType = (
  notification: any,
  navigation: any
) => {
  switch (notification?.type) {
    case "event":
      navigation.navigate(SCREEN_NAMES.EventDetails, {
        event_id: notification?.type_id,
      });
      break;
    case "announcement":
      navigation.navigate(SCREEN_NAMES.AnnouncementDetails, {
        announcement_id: notification?.type_id,
      });
      break;
    case "profile":
      navigation.navigate(SCREEN_NAMES.viewProfile, {
        ProfileID: notification?.type_id,
      });
      break;
    case "account":
      navigation.navigate(SCREEN_NAMES.userDetails);
      break;
    default:
      return null;
  }
};

export const formatCommentDate = (createdDate: string) => {
  const now = moment();
  const date = moment(createdDate);

  const diffDays = now.diff(date, "days");

  if (diffDays === 0) {
    return date.format("hh:mm A");
  } else if (diffDays === 1) {
    return "Yesterday";
  } else if (diffDays <= 7) {
    return `${diffDays} days ago`;
  } else {
    return date.format("DD MMM YYYY");
  }
};

export /**
 * 🔄 Builds a Map from normalized phone numbers to minimal contact data.
 * ✅ Skips invalid numbers
 * ✅ Deduplicates entries
 */
const buildContactMap = (contacts: any[]) => {
  const map = new Map<string, any>();

  for (const contact of contacts) {
    if (!Array.isArray(contact?.phoneNumbers)) continue;

    for (const phone of contact.phoneNumbers) {
      const normalized = normalizePhoneNumber(phone?.number);
      if (!normalized || map.has(normalized)) continue; // ⛔ Skip invalid or duplicate

      map.set(normalized, {
        displayName: contact.displayName || "Unknown",
        profileImage: contact.thumbnailPath || null,
        recordID: contact.recordID,
        phoneNumbers: contact.phoneNumbers || [],
      });
    }
  }

  return map;
};
