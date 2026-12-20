import { defaultCategorySettings } from "./categorySettings";
const STORAGE_KEY = "liteblock_category_settings";
/**
 * Manages persistent LiteBlock settings.
 *
 * Settings are stored using chrome.storage.local
 * so they survive service-worker restarts and
 * browser restarts.
 */
export class SettingsManager {
    settings;
    initialized = false;
    constructor() {
        this.settings = {
            ...defaultCategorySettings
        };
    }
    /**
     * Load settings from chrome.storage.local.
     *
     * If no saved settings exist, default settings
     * are used and stored.
     */
    async initialize() {
        if (this.initialized) {
            return;
        }
        const result = await chrome.storage.local.get(STORAGE_KEY);
        const storedSettings = result[STORAGE_KEY];
        if (storedSettings &&
            typeof storedSettings === "object") {
            this.settings = {
                ...defaultCategorySettings,
                ...storedSettings
            };
        }
        else {
            this.settings = {
                ...defaultCategorySettings
            };
            await this.save();
        }
        this.initialized = true;
        console.log("LiteBlock: persistent settings loaded", this.settings);
    }
    /**
     * Save current settings.
     */
    async save() {
        await chrome.storage.local.set({
            [STORAGE_KEY]: this.settings
        });
        console.log("LiteBlock: settings saved", this.settings);
    }
    /**
     * Get current settings.
     */
    getSettings() {
        return {
            ...this.settings
        };
    }
    /**
     * Check whether a setting is enabled.
     */
    isEnabled(setting) {
        return this.settings[setting];
    }
    /**
     * Enable or disable a setting.
     */
    async setEnabled(setting, enabled) {
        this.settings[setting] =
            enabled;
        await this.save();
        console.log(`LiteBlock: ${setting} ${enabled
            ? "enabled"
            : "disabled"}`);
    }
}
