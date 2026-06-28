const { mergeConfig } = require("@react-native/metro-config");
const { getDefaultConfig } = require("expo/metro-config");
const exclusionList = require("metro-config/src/defaults/exclusionList");

const defaultConfig = getDefaultConfig(__dirname);
const { assetExts } = defaultConfig.resolver;

const config = {
  server: {
    enableVisualizer: false, // Prevents infinite loading issue
    port: 8081, // Ensure Metro runs on the correct port
    enhanceMiddleware: (metroMiddleware, server) => {
      return (req, res, next) => {
        res.setHeader("Access-Control-Allow-Origin", "*");
        metroMiddleware(req, res, next);
      };
    },
  },
  transformer: {
    babelTransformerPath: require.resolve("react-native-svg-transformer"),
  },
  resolver: {
    assetExts: assetExts.filter((ext) => ext !== "svg"),
    sourceExts: ["jsx", "js", "ts", "tsx", "cjs", "json", "svg", "png"],
  },
};

module.exports = mergeConfig(defaultConfig, config);
