// LiteBlock Theme Manager
// Handles only Light/Dark mode.
// LiteBlock backend and popup logic remain in popup.ts.

(() => {
    "use strict";

    const STORAGE_KEY = "liteblock_theme";
    const LIGHT_THEME_COLOR = "#eef2ff";
    const DARK_THEME_COLOR = "#050505";
    const LIGHT_ICON = "/icons/light_mode_24dp_FFFF55_FILL1_wght400_GRAD0_opsz24.png";
    const DARK_ICON = "/icons/dark_mode_24dp_FFFF55_FILL1_wght400_GRAD0_opsz24.png";

    function getToggleButton() {
        return (
            document.getElementById("themeToggle") ||
            document.getElementById("themeToggleButton") ||
            document.querySelector("[data-theme-toggle]")
        );
    }

    function getSavedTheme() {
        try {
            const saved = localStorage.getItem(STORAGE_KEY);

            if (saved === "light" || saved === "dark") {
                return saved;
            }
        } catch {
            // Ignore storage errors.
        }

        return null;
    }

    function getSystemTheme() {
        return window.matchMedia("(prefers-color-scheme: dark)").matches
            ? "dark"
            : "light";
    }

    function updateToggleButton(theme) {
        const button = getToggleButton();
        const icon = document.getElementById("themeIcon");

        if (!button) {
            return;
        }

        const isDark = theme === "dark";

        if (icon) {
            icon.setAttribute(
                "src",
                isDark ? LIGHT_ICON : DARK_ICON
            );

            icon.setAttribute(
                "alt",
                isDark ? "Light mode icon" : "Dark mode icon"
            );
        }

        button.setAttribute("aria-pressed", String(isDark));
        button.dataset.theme = theme;

        button.setAttribute(
            "aria-label",
            isDark ? "Switch to light mode" : "Switch to dark mode"
        );
    }

    function applyTheme(theme, save = true) {
        document.documentElement.setAttribute("data-theme", theme);
        document.documentElement.style.colorScheme = theme;

        const themeColorMeta = document.querySelector(
            'meta[name="theme-color"]'
        );

        if (themeColorMeta) {
            themeColorMeta.setAttribute(
                "content",
                theme === "dark"
                    ? DARK_THEME_COLOR
                    : LIGHT_THEME_COLOR
            );
        }

        if (save) {
            try {
                localStorage.setItem(STORAGE_KEY, theme);
            } catch {
                // Ignore storage errors.
            }
        }

        updateToggleButton(theme);
    }

    function initializeTheme() {
        const savedTheme = getSavedTheme();

        const initialTheme =
            savedTheme !== null
                ? savedTheme
                : getSystemTheme();

        applyTheme(initialTheme, false);

        const button = getToggleButton();

        if (!button) {
            return;
        }

        button.addEventListener("click", () => {
            const currentTheme =
                document.documentElement.getAttribute("data-theme");

            const nextTheme =
                currentTheme === "dark"
                    ? "light"
                    : "dark";

            applyTheme(nextTheme, true);
        });
    }

    // Follow the operating-system theme only when
    // the user has not manually selected one.
    const mediaQuery =
        window.matchMedia("(prefers-color-scheme: dark)");

    mediaQuery.addEventListener?.("change", () => {
        if (!getSavedTheme()) {
            applyTheme(getSystemTheme(), false);
        }
    });

    if (document.readyState === "loading") {
        document.addEventListener(
            "DOMContentLoaded",
            initializeTheme
        );
    } else {
        initializeTheme();
    }
})();