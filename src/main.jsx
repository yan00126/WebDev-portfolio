import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import Hotjar from "@hotjar/browser";

const siteId = 6489320;
const hotjarVersion = 6;

Hotjar.init(siteId, hotjarVersion);

const container = document.getElementById("root");
const app = (
  <StrictMode>
    <App />
  </StrictMode>
);

// Production HTML is prerendered; the dev server serves an empty container.
if (container.hasChildNodes()) hydrateRoot(container, app);
else createRoot(container).render(app);
