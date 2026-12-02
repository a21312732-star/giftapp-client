import React from "react";
import { Navigate } from "react-router-dom";
import WebApp from "@/lib/telegram";

const App: React.FC = () => {
  const id = WebApp.initDataUnsafe?.user?.id;
  if (!id) return <div className="container" />;
  return <Navigate to={`/profile/${id}`} replace />;
};

export default App;
