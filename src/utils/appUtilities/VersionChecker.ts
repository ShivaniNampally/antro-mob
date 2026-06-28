import React, { useEffect } from "react";
import { Alert, Linking, Platform } from "react-native";
import VersionCheck from "react-native-version-check";
import { Config } from "../../api/config";

/**
 * Component to check for new app versions and notify the user.
 *
 * @component
 * @example
 * return <VersionChecker />
 *
 * @returns {null} Runs version check in the background.
 */
const VersionChecker: React.FC = () => {
  useEffect(() => {
    const checkAppVersion = async () => {
      try {
        if (!Config.AppBundles.APP_URL) {
          console.warn("App URL is not configured");
          return;
        }

        let latestVersion: string | undefined;

        if (Platform.OS === "ios") {
          // Fetch from Apple's API using correct format
          const appID = Config.AppBundles.IOS_BUNDLE_ID;
          const appStoreApiUrl = `https://itunes.apple.com/lookup?id=${appID}`;

          const response = await fetch(appStoreApiUrl);
          const responseText = await response.text();

          try {
            const jsonResponse = JSON.parse(responseText);
            latestVersion = jsonResponse?.results?.[0]?.version;
          } catch (jsonError) {
            console.error(
              "Invalid JSON response from App Store API. Response received:",
              responseText
            );
            return; // Exit if JSON is not valid
          }
        } else {
          latestVersion = await VersionCheck.getLatestVersion({
            provider: "playStore",
            packageName: Config.AppBundles.ANDROID_BUNDLE_ID,
            ignoreErrors: true,
          });
        }

        const currentVersion = VersionCheck.getCurrentVersion();

        if (latestVersion && latestVersion > currentVersion) {
          Alert.alert(
            "Update Required",
            "A new version of the app is available. Please update to continue using Antro.",
            [
              {
                text: "Update Now",
                onPress: async () => {
                  const url =
                    Platform.OS === "ios"
                      ? `https://apps.apple.com/app/id${Config.AppBundles.IOS_BUNDLE_ID}`
                      : await VersionCheck.getPlayStoreUrl({
                          packageName: Config.AppBundles.ANDROID_BUNDLE_ID,
                        });

                  Linking.openURL(url);
                },
              },
              { text: "Cancel", onPress: () => {} },
            ],
            { cancelable: false }
          );
        } else {
          console.log("App is up-to-date.");
        }
      } catch (error) {
        console.error("Error checking app version: ", error);
      }
    };

    checkAppVersion();
  }, []);

  return null;
};

export default VersionChecker;
