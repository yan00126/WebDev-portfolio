// Renders the page to HTML at build time, so crawlers that do not run
// JavaScript (many link previewers and AI crawlers) still see the content.
import { StrictMode } from "react";
import { renderToString } from "react-dom/server";
import App from "./App.jsx";

export function render() {
  return renderToString(
    <StrictMode>
      <App />
    </StrictMode>
  );
}
