import type { ComponentType } from "react";
import StoreIcon from "@/components/icons/tabs/Store";
import GiftsIcon from "@/components/icons/tabs/Gifts";
import LeaderboardIcon from "@/components/icons/tabs/Leaderboard";
import ProfileIcon from "@/components/icons/tabs/Profile";
import TasksIcon from "@/components/icons/tabs/Tasks";
import CrashIcon from "@/components/icons/tabs/Crash";
import PvPIcon from "@/components/icons/tabs/PvP";
import SearchTabIcon from "@/components/icons/tabs/SearchTab";
import { useTabBarVisible } from "./useTabBarVisible";
import WebApp from "@/lib/telegram";

export const tabConfigs = [
  { label: "Главная", route: "store" },
  { label: "Задания", route: "tasks" },
  { label: "Краш", route: "crash" },
  { label: "PvP", route: "pvp" },
  { label: "Розыск", route: "search" },
  { label: "Профиль", route: "profile" },
];

const routeIcons: Record<string, ComponentType> = {
  store: StoreIcon,
  gifts: GiftsIcon,
  leaderboard: LeaderboardIcon,
  profile: ProfileIcon,
  tasks: TasksIcon,
  crash: CrashIcon,
  pvp: PvPIcon,
  search: SearchTabIcon,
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
