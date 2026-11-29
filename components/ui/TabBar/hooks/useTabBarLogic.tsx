import type { ComponentType } from "react";
import StoreIcon from "@/components/icons/tabs/Store";
import ProfileIcon from "@/components/icons/tabs/Profile";
import TasksIcon from "@/components/icons/tabs/Tasks";
import CrashIcon from "@/components/icons/tabs/Crash";
import { useTabBarVisible } from "./useTabBarVisible";

export const tabConfigs = [
  { label: "Главная", route: "store" },
  { label: "Краш", route: "crash" },
  { label: "Задания", route: "tasks" },
  { label: "Профиль", route: "profile" },
];

const routeIcons: Record<string, ComponentType> = {
  store: StoreIcon,
  profile: ProfileIcon,
  tasks: TasksIcon,
  crash: CrashIcon,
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

export const isTabActive = (route: string, currentPath: string = "") => {
  return route === currentPath.replace("/", "");
};
