import { useEffect } from "react";
import { CSS } from "./styles.js";

const STYLE_ID = "kp-styles";

export function useInjectedStyles() {
  useEffect(() => {
    if (typeof document === "undefined" || document.getElementById(STYLE_ID)) return;
    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = CSS;
    document.head.appendChild(style);
  }, []);
}
