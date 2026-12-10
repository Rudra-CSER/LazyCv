import { createRoot } from "react-dom/client";
import { applyStoredTheme } from "./ui/theme";
import App from "./App.jsx";
// Fonts are bundled with the app, so pages look the same wherever they load
import "@fontsource-variable/inter";
import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/caveat";
import "./Style.scss";

applyStoredTheme();
createRoot(document.getElementById("root")).render(<App />);
