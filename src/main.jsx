import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import { BusyWidget } from "./components/Chrome.jsx";
import { SessionProvider } from "./session.jsx";
import "./styles.css";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <SessionProvider>
        <BusyWidget />
        <App />
      </SessionProvider>
    </BrowserRouter>
  </StrictMode>
);
