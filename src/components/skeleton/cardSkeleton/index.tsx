import React from "react";
import { View } from "react-native";
import SkeletonPlaceholder from "react-native-skeleton-placeholder";

import { styles } from "./styles";
import { appColor } from "../../../constants/colors";

const CardSkeleton = () => {
  const count = 3;
  return (
    <View style={styles.container}>
      {Array(count)
        .fill(0)
        .map((_, index) => (
          <SkeletonPlaceholder
            key={index}
            backgroundColor={appColor.smoke_white}
            highlightColor={appColor.skeletonGray}
          >
            <View style={styles.card}>
              <View style={styles.rowContainer}>
                <View style={styles.profileImage} />
                <View style={styles.textContainer}>
                  <View style={styles.nameLine} />
                  <View style={styles.infoLine} />
                </View>
              </View>

              {/* Details Section */}
              <View style={styles.detailsContainer}>
                <View style={styles.contactRow} />
                <View style={styles.phoneRow} />
              </View>
            </View>
          </SkeletonPlaceholder>
        ))}
    </View>
  );
};

export default CardSkeleton;
