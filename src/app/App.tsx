import type React from "react";
import { Toaster } from "sonner";

import "@/app/styles/index.css";
import AppRoutes from "./routes/AppRoutes";

const App: React.FC = () => {
  return (
    <>
      <Toaster
        position="top-center"
        offset={{ top: "max(0.75rem, env(safe-area-inset-top))" }}
        mobileOffset={{
          top: "max(0.75rem, env(safe-area-inset-top))",
          left: "1rem",
          right: "1rem",
        }}
        toastOptions={{
          unstyled: true,
          classNames: {
            toast: "ios-toast",
            title: "ios-toast-title",
            description: "ios-toast-description",
            success: "ios-toast-success",
            error: "ios-toast-error",
            info: "ios-toast-info",
          },
        }}
      />
      <AppRoutes />
    </>
  );
};

export default App;