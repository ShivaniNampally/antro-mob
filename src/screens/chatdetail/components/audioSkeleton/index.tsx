import React from "react";
import { View } from "react-native";
import SkeletonPlaceholder from "react-native-skeleton-placeholder";

const AudioSkeleton = () => (
  <SkeletonPlaceholder>
    <View style={{ flexDirection: "row", alignItems: "center" }}>
      <SkeletonPlaceholder.Item width={30} height={30} borderRadius={15} />
      <SkeletonPlaceholder.Item
        width={150}
        height={20}
        marginLeft={10}
        borderRadius={4}
      />
    </View>
  </SkeletonPlaceholder>
);

export default AudioSkeleton;
