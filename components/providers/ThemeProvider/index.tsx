import React, { createContext, useContext, useEffect, useState } from "react";
import WebApp from "@/lib/telegram";
import { darkColors, lightColors } from "./presets";
import {
  PlatformSpecificColors,
  SystemTheme,
  ThemeColors,
  ThemeContextType,
  ThemeMode,
} from "./types";
import { getCurrentColors } from "./parts/currentColors";

const THEME_KEY = "theme_mode";

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

/**
 * Advanced theming system for Telegram Mini Apps that handles:
 * - System/light/dark theme modes
 * - Platform-specific colors (iOS/Android/Web)
 * - CSS variable generation
 * - Telegram theme param integration
 * - Cloud storage persistence
 * - Real-time theme updates
 *
 * @example
 * <ThemeProvider>
 *   <App />
 * </ThemeProvider>
 *
 * // Using theme anywhere in the app:
 * function MyComponent() {
 *   const { colors, mode, setMode } = useTheme();
 *   return (
 *     <div style={{ color: colors.text }}>
 *       Current theme: {mode}
 *     </div>
 *   );
 * }
 */
export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  // first check for WebApp. if error, return light theme
  let systemTheme: SystemTheme = "light";
  try {
    systemTheme = WebApp.colorScheme as SystemTheme;
  } catch (error) {
    console.error("Failed to get system theme:", error);
    return (
      <ThemeContext.Provider
        value={{
          mode: "light",
          setMode: () => {},
          colors: lightColors,
          systemTheme: "light",
          isLoading: false,
        }}
      >
        {children}
      </ThemeContext.Provider>
    );
  }
  const [mode, setMode] = useState<ThemeMode>("system");
  const [isLoading, setIsLoading] = useState(true);
  const [colors, setColors] = useState<ThemeColors & PlatformSpecificColors>(
    systemTheme === "dark" ? darkColors : lightColors
  );

  const updateThemeColors = () => {
    const newColors = getCurrentColors(mode);
    setColors(newColors);

    WebApp.setHeaderColor(`#${newColors.mainBg.replace("#", "")}`);
    WebApp.setBottomBarColor(`#${newColors.bottomBarBg.replace("#", "")}`);
    WebApp.setBackgroundColor(`#${newColors.mainBg.replace("#", "")}`);

    const root = document.documentElement;

    // Set all colors including platform-specific ones
    Object.entries(newColors).forEach(([key, value]) => {
      const cssKey = `--theme-${key.replace(
        /[A-Z]/g,
        (m) => `-${m.toLowerCase()}`
      )}`;
      root.style.setProperty(cssKey, value);

      if (!value.includes("rgba")) {
        const rgb: string | undefined = value
          .match(/\w\w/g)
          ?.map((x: string): number => parseInt(x, 16))
          .join(", ");
        if (rgb) {
          root.style.setProperty(`${cssKey}-rgb`, rgb);
        }
      }
    });

    // GiftStar brand palette (lime on emerald) overrides the Telegram theme.
    const brand: Record<string, string> = {
      "--theme-main-bg": "#04120e",
      "--theme-secondary-bg": "#071c14",
      "--theme-tiles-bg": "#071c14",
      "--theme-button": "#c6f000",
      "--theme-button-text": "#0a1408",
      "--theme-text": "#eaf7d8",
      "--theme-subtitle": "#9bbf7a",
      "--theme-separator": "rgba(198, 240, 0, 0.18)",
      "--theme-separator-rgb": "198, 240, 0",
      "--theme-border": "rgba(198, 240, 0, 0.25)",
      "--tg-theme-text-color": "#eaf7d8",
      "--tg-theme-hint-color": "#9bbf7a",
      "--tg-theme-link-color": "#c6f000",
      "--tg-theme-button-color": "#c6f000",
      "--tg-theme-button-text-color": "#0a1408",
      "--tg-theme-bg-color": "#04120e",
      "--tg-theme-secondary-bg-color": "#071c14",
    };
    Object.entries(brand).forEach(([key, value]) => {
      root.style.setProperty(key, value);
    });

    const body = document.getElementsByTagName("body")[0];
    if ((mode === "system" && systemTheme === "dark") || mode === "dark") {
      body.classList.add("dark");
      body.classList.remove("light");
    } else {
      body.classList.add("light");
      body.classList.remove("dark");
    }
  };

  const handleSetMode = (newMode: ThemeMode) => {
    setMode(newMode);
    WebApp.CloudStorage.setItem(THEME_KEY, newMode);
    updateThemeColors();
  };

  useEffect(() => {
    let settled = false;
    const finish = (value?: string | null) => {
      if (settled) return;
      settled = true;
      if (value) setMode(value as ThemeMode);
      setIsLoading(false);
    };

    // CloudStorage can be slow or unavailable; never block the theme on it.
    const timer = window.setTimeout(() => finish(null), 1500);

    try {
      WebApp.CloudStorage.getItem(THEME_KEY, (error, value) => {
        window.clearTimeout(timer);
        finish(error ? null : value);
      });
    } catch {
      window.clearTimeout(timer);
      finish(null);
    }

    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    WebApp.onEvent("themeChanged", updateThemeColors);
    return () => {
      WebApp.offEvent("themeChanged", updateThemeColors);
    };
  }, [mode, systemTheme]);

  useEffect(() => {
    if (isLoading) return;
    updateThemeColors();
  }, [mode, isLoading]);

  return (
    <ThemeContext.Provider
      value={{
        mode,
        setMode: handleSetMode,
        colors,
        systemTheme,
        isLoading,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

/**
 * Hook to access theme settings and colors
 * @returns {ThemeContextType} Theme controls and current color values
 *
 * @example
 * const { colors, mode, setMode } = useTheme();
 * // Use CSS variables in styled-components
 * const StyledDiv = styled.div`
 *   background: var(--theme-main-bg);
 *   color: var(--theme-text);
 * `;
 */
export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within ThemeProvider");
  }
  return context;
};
