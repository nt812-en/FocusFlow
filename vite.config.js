/**
 * vite.config.ts — FocusFlow build + secure AI proxy
 *
 * NEURODIVERGENT / TRUST RATIONALE:
 * The AI that breaks tasks into micro-steps is the app's "executive-function
 * prosthetic." For it to be trustworthy it must (a) work reliably and (b) never
 * leak the user's credentials. We therefore proxy NVIDIA NIM through the dev
 * server and inject the Authorization header SERVER-SIDE. The API key is read
 * from `NVIDIA_API_KEY` (note: NOT prefixed with VITE_), so Vite never inlines
 * it into the client bundle. The browser only ever talks to a relative
 * `/api/nim/*` path.
 */
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
export default defineConfig(function (_a) {
    var _b;
    var command = _a.command, mode = _a.mode;
    // Load .env without the VITE_ prefix restriction so we can read the secret key.
    var env = loadEnv(mode, process.cwd(), "");
    var apiKey = (_b = env.NVIDIA_API_KEY) !== null && _b !== void 0 ? _b : "";
    return {
        // Served from a subpath on GitHub Pages (/FocusFlow/), root in dev.
        base: command === "build" ? "/FocusFlow/" : "/",
        plugins: [react()],
        server: {
            proxy: {
                "/api/nim": {
                    target: "https://integrate.api.nvidia.com",
                    changeOrigin: true,
                    secure: true,
                    rewrite: function (path) { return path.replace(/^\/api\/nim/, ""); },
                    configure: function (proxy) {
                        proxy.on("proxyReq", function (proxyReq) {
                            if (apiKey) {
                                proxyReq.setHeader("Authorization", "Bearer ".concat(apiKey));
                            }
                        });
                    },
                },
            },
        },
    };
});
