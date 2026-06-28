import React from "react";
import { View } from "react-native";
import SkeletonPlaceholder from "react-native-skeleton-placeholder";

import { styles } from "./styles";
import { appColor } from "../../../constants/colors";

const ProfileSkeleton = ({ fieldCount, showImage }: any) => {
  const skeletonFields = Array.from({ length: fieldCount }, (_, index) => (
    <View key={index} style={styles.textInputSkeleton} />
  ));
  return (
    <View style={styles.container}>
      <SkeletonPlaceholder
        backgroundColor={appColor.smoke_white}
        highlightColor={appColor.skeletonGray}
      >
        <View style={styles.skeletonContainer}>
          {showImage && <View style={styles.imageSkeleton} />}
          <View
            style={[
              styles.skeletonTextInputContainer,
              !showImage && styles.margin,
            ]}
          >
            {skeletonFields}
          </View>
        </View>
      </SkeletonPlaceholder>
    </View>
  );
};

export default ProfileSkeleton;
