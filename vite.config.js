import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ command, mode }) => {
  if (command === "build") {
    const { VITE_API_URL } = loadEnv(mode, process.cwd(), "VITE_API_URL");
    const value = VITE_API_URL?.trim() ?? "";
    const url = URL.parse(value);

    if (!url || !/^https?:\/\/[^/]/i.test(value) || /[\s\\?#]/.test(value) || url.username || url.password) {
      throw new Error("VITE_API_URL wajib berupa URL HTTP(S) absolut tanpa kredensial, query, atau fragment.");
    }

    const hostname = url.hostname.replace(/\.$/, "");
    const localHost = /(^|\.)localhost$|^127\.|^0\.0\.0\.0$|^\[::(?:1|ffff:7f[\da-f]{2}:[\da-f]+)?\]$/i;
    if (localHost.test(hostname)) {
      throw new Error("VITE_API_URL untuk build production tidak boleh mengarah ke localhost.");
    }
  }

  return { plugins: [react()] };
});
