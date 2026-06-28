import React from "react";
import SkeletonPlaceholder from "react-native-skeleton-placeholder";
import { View } from "react-native";
import { styles } from "./styles";
import { appColor } from "../../../constants/colors";

const ViewSkeleton = () => {
  return (
    <View style={styles.modalContainer}>
      <SkeletonPlaceholder
        backgroundColor={appColor.smoke_white}
        highlightColor={appColor.skeletonGray}
      >
        <View style={styles.skeletonContainer}>
          <View style={styles.imageContainer}>
            <View style={styles.imageSkeleton} />
          </View>

          <View style={styles.textContainer}>
            <View style={styles.nameSkeleton} />
            <View style={styles.designationSkeleton} />
          </View>

          <View style={styles.contactContainer}>
            <View style={styles.emailSkeleton} />
            <View style={styles.phoneSkeleton} />
          </View>
        </View>
      </SkeletonPlaceholder>
    </View>
  );
};

export default ViewSkeleton;
