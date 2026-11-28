import { useMemo } from "react";

/**
 * Bottom navigation tabs. Labels follow the reference design.
 */
export const useTabConfigs = () => {
  return useMemo(
    () => [
      { label: "Главная", route: "store" },
      { label: "Задания", route: "tasks" },
      { label: "Краш", route: "crash" },
      { label: "PvP", route: "pvp" },
      { label: "Розыск", route: "search" },
      { label: "Профиль", route: "profile" },
    ],
    []
  );
};
