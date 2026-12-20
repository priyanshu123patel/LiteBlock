import { defineConfig } from "vite";
import { resolve } from "path";

export default defineConfig({

    // Treat src/ as the Vite project root
    root: resolve(__dirname, "src"),

    // Keep the existing public/ folder available
    publicDir: resolve(__dirname, "public"),

    build: {

        outDir: resolve(__dirname, "dist"),

        emptyOutDir: true,

        rollupOptions: {

            input: {

                popup: resolve(
                    __dirname,
                    "src/popup/index.html"
                ),

                background: resolve(
                    __dirname,
                    "src/background/serviceWorker.ts"
                )
            },

            output: {

                entryFileNames: (chunkInfo) => {

                    if (chunkInfo.name === "background") {
                        return "background.js";
                    }

                    return "assets/[name].js";
                },

                chunkFileNames:
                    "assets/[name].js",

                assetFileNames:
                    "assets/[name][extname]"
            }
        }
    }
});