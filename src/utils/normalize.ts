import { Dimensions, Platform, PixelRatio } from "react-native";
import { default as normalizeSize } from "react-native-normalize";

export const { width: WINDOW_WIDTH, height: WINDOW_HEIGHT } =
  Dimensions.get("window");

const wscale: number = WINDOW_WIDTH / 414;
const hscale: number = WINDOW_HEIGHT / 896;

export const normalize = (size: number) => {
  return normalizeSize(size);
};

export const normalizeRequired = (
  size: number,
  based: "width" | "height" = "height"
) => {
  const newSize = based === "height" ? size * hscale : size * wscale;
  if (Platform.OS === "ios") {
    return Math.round(PixelRatio.roundToNearestPixel(newSize));
  } else {
    return Math.round(PixelRatio.roundToNearestPixel(newSize)) + 2;
  }
};
