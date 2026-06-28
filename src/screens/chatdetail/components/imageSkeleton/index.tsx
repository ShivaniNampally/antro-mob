import React from "react";
import SkeletonPlaceholder from "react-native-skeleton-placeholder";

const ImageSkeleton = () => {
  return (
    <SkeletonPlaceholder>
      <SkeletonPlaceholder.Item width={250} height={220} borderRadius={10} />
    </SkeletonPlaceholder>
  );
};

export default ImageSkeleton;
