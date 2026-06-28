import React, { useEffect, useRef, useState } from "react";
import {
  SafeAreaView,
  View,
  TouchableOpacity,
  Text,
  Alert,
  BackHandler,
} from "react-native";
import { WebView } from "react-native-webview";
import Icon from "react-native-vector-icons/Ionicons";
import { styles } from "./styles";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import { selectPermissions } from "../../redux/reducers/permissions";

const PrivacyPolicy = ({ navigation }: any) => {
  const { t } = useTranslation();
  const { selectedLanguage } = useSelector(selectPermissions);
  const webviewRef = useRef(null);
  const [canGoBack, setCanGoBack] = useState(false);
  const url = "https://antrocorp.com/privacy-policy";

  const handleBackPress = () => {
    if (canGoBack) {
      webviewRef?.current?.goBack();
    } else {
      navigation.goBack();
    }
  };
  const handleBackAction = () => {
    navigation.goBack();
    return true;
  };
  useEffect(() => {
    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      handleBackAction
    );
    return () => {
      backHandler.remove();
    };
  }, []);
  const injectedJavaScript = `
    document.addEventListener('message', function(event) {
      window.ReactNativeWebView.postMessage(JSON.stringify({event: 'CustomEvent', data: 'This is data from the webpage'}));
    });
    
    // Example: Send a message to React Native when a button is clicked on the webpage
    var myButton = document.querySelector('#myButton');
    if (myButton) {
      myButton.addEventListener('click', function() {
        window.ReactNativeWebView.postMessage(JSON.stringify({event: 'ButtonClicked', message: 'Privacy policy button clicked'}));
      });
    }
    true; // Note: Required for injectedJavaScript
  `;

  const onMessage = (event: any) => {
    try {
      const messageData = JSON.parse(event.nativeEvent.data);
      if (messageData.event === "ButtonClicked") {
        Alert.alert("Message from WebPage", messageData.message);
      }
    } catch (error) {
      console.error("Error processing message from WebView: ", error);
    }
  };

  const customHeader = () => (
    <View style={styles.header}>
      <TouchableOpacity onPress={handleBackPress} style={styles.backButton}>
        <Icon
          name={selectedLanguage == "en" ? "arrow-back" : "arrow-forward"}
          size={24}
          color="black"
        />
      </TouchableOpacity>
      <Text style={styles.headerTitle}>
        {t("Texts.SideMenu.PrivacyPolicy")}
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {customHeader()}
      <WebView
        ref={webviewRef}
        source={{ uri: url }}
        style={styles.webViewContainer}
        startInLoadingState={true}
        onMessage={onMessage}
        onNavigationStateChange={(navState) => setCanGoBack(navState.canGoBack)}
        injectedJavaScript={injectedJavaScript}
        javaScriptEnabled={true}
      />
    </SafeAreaView>
  );
};

export default PrivacyPolicy;
