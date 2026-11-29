import { defineConfig } from "vite";

export default defineConfig({
    // GitHub Pages publica em noemimedeiros.github.io/portfolio/
    base: "/portfolio/",

    server: {
        port: 5173,
    },

    build: {
        target: "es2022",
        assetsInlineLimit: 0,
    },
});
