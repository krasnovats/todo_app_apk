import type React from "react";
import { Toaster } from "sonner";

import "@/app/styles/index.css";
import AppRoutes from "./routes/AppRoutes";

const App: React.FC = () => {
  return (
    <>
      <Toaster position="top-center" richColors />
      <AppRoutes />
    </>
  );
};

export default App;