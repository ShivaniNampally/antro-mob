// Entry file for React Native application
import { AppRegistry } from "react-native";
import App from "./App";
import { name as appName } from "./app.json";
import "react-native-gesture-handler";

// Register the main app
AppRegistry.registerComponent(appName, () => App);
