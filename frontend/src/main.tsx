import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "@telegram-apps/telegram-ui/dist/styles.css";
import { App } from "./App";
import { ThemeAppRoot } from "./components/ThemeAppRoot";
import { ToastProvider } from "./components/toast";
import "./styles.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <ThemeAppRoot>
        <ToastProvider>
          <App />
        </ToastProvider>
      </ThemeAppRoot>
    </BrowserRouter>
  </StrictMode>,
);
