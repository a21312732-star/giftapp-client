import { useMemo } from "react";

/**
 * Bottom navigation tabs — cases + crash.
 */
export const useTabConfigs = () => {
  return useMemo(
    () => [
      { label: "Главная", route: "store" },
      { label: "Мины", route: "mines" },
      { label: "Апгрейд", route: "upgrade" },
      { label: "Краш", route: "crash" },
      { label: "Задания", route: "tasks" },
      { label: "Профиль", route: "profile" },
    ],
    []
  );
};
