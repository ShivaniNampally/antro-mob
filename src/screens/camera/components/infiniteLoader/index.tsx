import React, { useState, useEffect } from "react";
import { Animated, View } from "react-native";
import { styles } from "./styles";

const SkeletonLoader = ({ isLoading }: any) => {
  const [loadingAnimation] = useState(new Animated.Value(0));

  useEffect(() => {
    if (isLoading) {
      Animated.loop(
        Animated.timing(loadingAnimation, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: true,
        })
      ).start();
    }
  }, [loadingAnimation, isLoading]);

  const translateX = loadingAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: [-250, 250], // Move left to right across the screen
  });

  return (
    <View style={styles.skeletonWrapper}>
      <Animated.View
        style={[styles.skeleton, { transform: [{ translateX }] }]}
      />
    </View>
  );
};

export default SkeletonLoader;
