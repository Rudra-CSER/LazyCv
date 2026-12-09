import { createRoot } from "react-dom/client";
import { applyStoredTheme } from "./ui/theme";
import App from "./App.jsx";
import "./Style.scss";

applyStoredTheme();
createRoot(document.getElementById("root")).render(<App />);
