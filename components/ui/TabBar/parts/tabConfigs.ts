import { useMemo } from "react";

/**
 * Bottom navigation tabs — cases + crash.
 */
export const useTabConfigs = () => {
  return useMemo(
    () => [
      { label: "Главная", route: "store" },
      { label: "Игры", route: "games" },
      { label: "Задания", route: "tasks" },
      { label: "Профиль", route: "profile" },
    ],
    []
  );
};
