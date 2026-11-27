import WebApp from "@/lib/telegram";
import { useEffect } from "react";

export const useLoadPage = () => {
  useEffect(() => {
    WebApp.BackButton.hide();
    WebApp.SecondaryButton.hide();
    WebApp.MainButton.hide();
  }, []);
};
