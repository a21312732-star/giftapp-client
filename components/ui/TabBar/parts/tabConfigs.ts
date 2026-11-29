import { useMemo } from "react";

/**
 * Bottom navigation tabs — case-only build.
 */
export const useTabConfigs = () => {
  return useMemo(
    () => [
      { label: "Главная", route: "store" },
      { label: "Задания", route: "tasks" },
      { label: "Профиль", route: "profile" },
    ],
    []
  );
};
