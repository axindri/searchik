import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@telegram-apps/telegram-ui/dist/styles.css";
import { App } from "./App";
import { ThemeAppRoot } from "./ThemeAppRoot";
import { ToastProvider } from "./toast";
import "./styles.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ThemeAppRoot>
      <ToastProvider>
        <App />
      </ToastProvider>
    </ThemeAppRoot>
  </StrictMode>,
);
