import { PlatformSpecificColors, ThemeColors } from "./types";

// Palette matched to the Easy Gift reference design (dark blue-grey surfaces,
// bright blue accents, green/purple/orange highlights).
export const darkColors: ThemeColors & PlatformSpecificColors = {
  hint: "#8a97a7",
  headerBg: "#14181e",
  secondaryBg: "#1b2027",
  bottomBarBg: "#171c22",
  text: "#eef2f6",
  separator: "#2a323d",
  buttonText: "#ffffff",
  link: "#4aa3ff",
  accent: "#4aa3ff",
  sectionBg: "#1b2027",
  destructive: "#ef4444",
  bg: "#14181e",
  button: "#2f8cf0",
  subtitle: "#8a97a7",
  sectionHeader: "#9aa7b6",

  tabbarBg: "#171c22",
  mainBg: "#14181e",
  modalBg: "#1b2027",
  tilesBg: "#1c232b",
  tableBg: "#1b2027",
  sectionSeparatorBg: "#14181e",
  searchBg: "#1d242d",
};

export const lightColors: ThemeColors & PlatformSpecificColors = {
  ...darkColors,
};
