import { PlatformSpecificColors, ThemeColors } from "./types";

// Winter palette: deep night-blue surfaces with icy accents.
export const darkColors: ThemeColors & PlatformSpecificColors = {
  hint: "#8fb3cc",
  headerBg: "#0b1622",
  secondaryBg: "#101f2e",
  bottomBarBg: "#0e1c2a",
  text: "#eaf6ff",
  separator: "#23384a",
  buttonText: "#ffffff",
  link: "#7fd4ff",
  accent: "#7fd4ff",
  sectionBg: "#152838",
  destructive: "#ef6b6b",
  bg: "#0b1622",
  button: "#2f8cf0",
  subtitle: "#8fb3cc",
  sectionHeader: "#9fc4dc",

  tabbarBg: "#0e1c2a",
  mainBg: "#0b1622",
  modalBg: "#101f2e",
  tilesBg: "#152838",
  tableBg: "#101f2e",
  sectionSeparatorBg: "#0b1622",
  searchBg: "#132534",
};

export const lightColors: ThemeColors & PlatformSpecificColors = {
  ...darkColors,
};
