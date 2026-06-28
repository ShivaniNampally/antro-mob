import React from "react";
import { View } from "react-native";
import SkeletonPlaceholder from "react-native-skeleton-placeholder";

const FileSkeleton = () => (
  <SkeletonPlaceholder>
    <SkeletonPlaceholder.Item
      width={150}
      height={20}
      marginTop={10}
      borderRadius={4}
    />
  </SkeletonPlaceholder>
);

export default FileSkeleton;
