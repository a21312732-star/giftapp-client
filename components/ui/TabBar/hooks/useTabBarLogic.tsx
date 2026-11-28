import type { ComponentType } from "react";
import StoreIcon from "@/components/icons/tabs/Store";
import GiftsIcon from "@/components/icons/tabs/Gifts";
import LeaderboardIcon from "@/components/icons/tabs/Leaderboard";
import ProfileIcon from "@/components/icons/tabs/Profile";
import { useTabBarVisible } from "./useTabBarVisible";
import WebApp from "@/lib/telegram";

export const tabConfigs = [
  { label: "Главная", route: "store" },
  { label: "Подарки", route: "gifts" },
  { label: "Рейтинг", route: "leaderboard" },
  { label: "Профиль", route: "profile" },
];

const routeIcons: Record<string, ComponentType> = {
  store: StoreIcon,
  gifts: GiftsIcon,
  leaderboard: LeaderboardIcon,
  profile: ProfileIcon,
};

export const useTabBarLogic = (
  currentPath: string,
  _previousPath: string,
  configs: { label: string; route: string }[]
) => {
  const tabsData = configs.map(({ label, route }) => ({
    icon: routeIcons[route] ?? StoreIcon,
    label,
    route,
  }));

  const isVisible = useTabBarVisible();

  return {
    tabsData,
    isVisible,
  };
};

// Helper function to check if a tab is active
export const isTabActive = (route: string, currentPath: string = "") => {
  const routeArr = currentPath.split("/");
  if (routeArr.length > 1) {
    if (routeArr[0] === "profile") {
      const userId = parseInt(routeArr[1]);
      if (userId === WebApp.initDataUnsafe?.user?.id) {
        return route === "profile";
      }
      return route === "leaderboard";
    }
  }
  return route === currentPath.replace("/", "");
};
