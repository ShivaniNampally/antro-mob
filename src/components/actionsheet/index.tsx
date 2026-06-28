import React from "react";
import { Actionsheet } from "native-base";
import LinearGradient from "react-native-linear-gradient";

import { styles } from "./styles";
import { appColor } from "../../constants/colors";

type Props = React.ComponentProps<typeof Actionsheet>;

const ActionSheet: React.FC<Props> = (Props) => {
  return (
    <Actionsheet {...Props} style={styles.ActionSheetStyle}>
      <Actionsheet.Content
        roundedTop={20}
        padding={0}
        style={styles.actionSheet}
      >
        <LinearGradient
          colors={appColor?.gradientColors}
          style={styles.bottomSheetMainView}
        >
          {Props.children}
        </LinearGradient>
      </Actionsheet.Content>
    </Actionsheet>
  );
};

export default ActionSheet;
