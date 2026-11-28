import { darkColors, lightColors } from "../presets";
import { PlatformSpecificColors, ThemeColors, ThemeMode } from "../types";

/**
 * Returns the design palette for the selected mode.
 *
 * The reference design uses its own dark palette, so Telegram theme params are
 * intentionally not applied here; layout and colors stay consistent across
 * clients.
 */
export const getCurrentColors = (
  mode: ThemeMode
): ThemeColors & PlatformSpecificColors => {
  return mode === "light" ? lightColors : darkColors;
};
