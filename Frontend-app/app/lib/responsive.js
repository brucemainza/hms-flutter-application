import { Dimensions, PixelRatio } from "react-native";

// Get screen dimensions
const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");

// Calculate aspect ratio
export const ASPECT_RATIO = SCREEN_HEIGHT / SCREEN_WIDTH;

// Device type detection based on aspect ratio
export const isTallDevice = ASPECT_RATIO > 2.1; // Modern phones (iPhone X, 11, 12, 13, 14, 15 series)
export const isShortDevice = ASPECT_RATIO < 1.7; // Older phones or tablets
export const isStandardDevice = ASPECT_RATIO >= 1.7 && ASPECT_RATIO <= 2.1; // Standard phones

// Base dimensions (iPhone 8/SE - standard reference)
const BASE_WIDTH = 375;
const BASE_HEIGHT = 667;
const BASE_ASPECT_RATIO = BASE_HEIGHT / BASE_WIDTH;

// Responsive scaling functions
export const scale = (size) => {
  const scaleFactor = SCREEN_WIDTH / BASE_WIDTH;
  return Math.round(size * scaleFactor);
};

export const verticalScale = (size) => {
  const scaleFactor = SCREEN_HEIGHT / BASE_HEIGHT;
  return Math.round(size * scaleFactor);
};

// Moderate scale - less aggressive scaling
export const moderateScale = (size, factor = 0.5) => {
  const scaleFactor = SCREEN_WIDTH / BASE_WIDTH;
  return Math.round(size + (scaleFactor - 1) * size * factor);
};

// Aspect ratio aware scaling
export const aspectRatioScale = (size) => {
  const ratioFactor = ASPECT_RATIO / BASE_ASPECT_RATIO;
  // For tall devices, scale down slightly to prevent content from being too spread out
  // For short devices, scale up slightly to make better use of space
  if (isTallDevice) {
    return Math.round(size * (1 - (ratioFactor - 1) * 0.3));
  } else if (isShortDevice) {
    return Math.round(size * (1 + (1 - ratioFactor) * 0.2));
  }
  return size;
};

// Get responsive font size
export const fontSize = (size) => {
  return moderateScale(size, 0.3);
};

// Get responsive padding/margin
export const spacing = (size) => {
  return moderateScale(size, 0.5);
};

// Get screen dimensions
export const getScreenDimensions = () => ({
  width: SCREEN_WIDTH,
  height: SCREEN_HEIGHT,
  aspectRatio: ASPECT_RATIO,
});

// Get responsive width percentage
export const widthPercentage = (percentage) => {
  return (SCREEN_WIDTH * percentage) / 100;
};

// Get responsive height percentage
export const heightPercentage = (percentage) => {
  return (SCREEN_HEIGHT * percentage) / 100;
};

// Get safe area aware dimensions
export const getSafeAreaDimensions = (insets) => {
  return {
    width: SCREEN_WIDTH - insets.left - insets.right,
    height: SCREEN_HEIGHT - insets.top - insets.bottom,
    top: insets.top,
    bottom: insets.bottom,
    left: insets.left,
    right: insets.right,
  };
};

