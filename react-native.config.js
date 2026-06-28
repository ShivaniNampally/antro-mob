module.exports = {
  project: {
    ios: {},
    android: {},
  },
  assets: ["./src/assets/fonts"],
  dependencies: {
    "@notifee/react-native": {
      platforms: {
        ios: null, // Disables linking for iOS
      },
    },
  },
};
