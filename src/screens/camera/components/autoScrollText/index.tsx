import React, { useState, useEffect } from "react";
import { Modal, View, Text, ScrollView, Animated } from "react-native";
import { Easing } from "react-native-reanimated";
import { useTranslation } from "react-i18next";

import { styles } from "./styles";
import SkeletonLoader from "../infiniteLoader";

const LoadingModal = ({ isLoading }: any) => {
  const { t } = useTranslation();
  const texts: any = t("Texts.Camera.loadingMessages", {
    returnObjects: true,
  }); // Ensure it's treated as an array

  const [currentTextIndex, setCurrentTextIndex] = useState(0);
  const scrollX = new Animated.Value(0);

  useEffect(() => {
    if (isLoading) {
      const intervalId = setInterval(() => {
        setCurrentTextIndex((prevIndex) => (prevIndex + 1) % texts?.length);
      }, 5000);

      return () => clearInterval(intervalId);
    }
  }, [texts?.length, isLoading]);

  useEffect(() => {
    if (isLoading) {
      scrollX.setValue(0);
      Animated.timing(scrollX, {
        toValue: 1,
        duration: 8000,
        easing: Easing.linear,
        useNativeDriver: true,
      }).start();
    }
  }, [isLoading, currentTextIndex]);

  const translateX = scrollX.interpolate({
    inputRange: [0, 1],
    outputRange: [300, -600],
  });

  return (
    <Modal visible={isLoading} transparent={true} animationType="fade">
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          <SkeletonLoader isLoading={isLoading} />

          <View style={styles.textWrapper}>
            <Animated.View style={[{ transform: [{ translateX }] }]}>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <Text style={styles.scrollText}>{texts[currentTextIndex]}</Text>
              </ScrollView>
            </Animated.View>
          </View>
        </View>
      </View>
    </Modal>
  );
};
export default LoadingModal;
