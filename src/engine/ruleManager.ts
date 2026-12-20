import type { LiteBlockRule } from "./types";

import { SettingsManager } from "../settings/settingsManager";
import { RuleValidator } from "./ruleValidator";
import { StatsManager } from "./statsManager";
import { AllowlistManager } from "../settings/allowlistManager";
import { PackDatabase } from "../rules/packDatabase";
import {
    RuleDatabase
} from "../rules/ruleDatabase";


export class RuleManager {

    private settingsManager: SettingsManager;
    private ruleValidator: RuleValidator;
    private ruleDatabase: RuleDatabase;
    private statsManager: StatsManager;
    private allowlistManager: AllowlistManager;
    private packDatabase: PackDatabase;

    constructor(
        packDatabase?: PackDatabase,
        ruleDatabase?: RuleDatabase,
        statsManager?: StatsManager
    ) {

        this.settingsManager =
            new SettingsManager();

        this.ruleValidator =
            new RuleValidator();

        this.statsManager =
            statsManager ??
            new StatsManager();

        this.ruleDatabase =
            ruleDatabase ??
            new RuleDatabase();

        this.allowlistManager =
            new AllowlistManager();

        this.packDatabase =
            packDatabase ??
            new PackDatabase();
    }

    /**
 * Initialize persistent settings and allowlist.
 */
    async initialize(): Promise<void> {

        await this.settingsManager.initialize();

        await this.allowlistManager.initialize();

        await this.packDatabase.initialize();
    }

    /**
     * Add dynamic LiteBlock rules.
     *
     * Existing rules with the same IDs are removed first.
     */
    async addRules(
        rules: LiteBlockRule[]
    ): Promise<void> {
        if (rules.length === 0) {
            return;
        }
        const validation =
            this.ruleValidator.validateAll(rules);

        if (!validation.valid) {

            console.error(
                "LiteBlock: invalid rules",
                validation.errors
            );

            throw new Error(
                validation.errors.join("; ")
            );
        }


        const dynamicRules:
            chrome.declarativeNetRequest.Rule[] =
            rules.map((rule) => ({

                id: rule.id,

                priority: rule.priority,

                action: {
                    type:
                        rule.type === "allow"
                            ? "allow"
                            : "block"
                },

                condition: {
                    urlFilter: rule.urlFilter,

                    resourceTypes:
                        rule.resourceTypes
                }
            }));


        const ruleIds =
            dynamicRules.map(
                (rule) => rule.id
            );


        await chrome.declarativeNetRequest
            .updateDynamicRules({

                removeRuleIds:
                    ruleIds,

                addRules:
                    dynamicRules
            });


        console.log(
            "LiteBlock: dynamic rules updated",
            dynamicRules
        );
    }


    /**
     * Remove dynamic LiteBlock rules.
     */
    async removeRules(
        ruleIds: number[]
    ): Promise<void> {

        if (ruleIds.length === 0) {
            return;
        }


        await chrome.declarativeNetRequest
            .updateDynamicRules({

                removeRuleIds:
                    ruleIds
            });


        console.log(
            "LiteBlock: dynamic rules removed",
            ruleIds
        );
    }


    /**
     * Get currently installed dynamic rules.
     */
    async getRules(): Promise<
        chrome.declarativeNetRequest.Rule[]
    > {

        return await chrome.declarativeNetRequest
            .getDynamicRules();
    }


    /**
 * Synchronize DNR rules with the current settings.
 */
    /**
 * Synchronize DNR rules with the current settings.
 */
    /**
 * Synchronize DNR rules with the current settings.
 */
    async syncCategorySettings(): Promise<void> {

        const syncStart =
            performance.now();

        const settings =
            this.settingsManager.getSettings();


        /*
         * Remove every currently installed
         * dynamic rule first.
         *
         * This includes normal blocking rules
         * and allowlist rules.
         */
        const currentRules =
            await this.getRules();


        const currentRuleIds =
            currentRules.map(
                (rule) => rule.id
            );


        await this.removeRules(
            currentRuleIds
        );


        /*
         * Master protection switch.
         */
        if (!settings.protection) {

            console.log(
                "LiteBlock protection is OFF."
            );

            return;
        }


        /*
         * Get enabled LiteBlock blocking rules.
         *
         * These are our application-level
         * LiteBlockRule objects.
         */
        const enabledPackIds =
            new Set(
                this.packDatabase
                    .getEnabledPacks()
                    .map(
                        (pack) => pack.id
                    )
            );

        const rules =
            this.ruleDatabase
                .getEnabledRules(
                    settings,
                    enabledPackIds
                );


        /*
         * Install normal blocking rules.
         */
        await this.addRules(
            rules
        );


        /*
         * Build and install allowlist rules
         * separately because they are native
         * DNR Rule objects rather than LiteBlockRule
         * objects.
         */
        const allowlistRules =
            this.buildAllowlistRules();


        if (
            allowlistRules.length > 0
        ) {

            await chrome.declarativeNetRequest
                .updateDynamicRules({

                    addRules:
                        allowlistRules

                });


            console.log(
                "LiteBlock: allowlist rules installed",
                allowlistRules
            );
        }


        console.log(
            "LiteBlock: category settings synchronized",
            settings
        );

        const syncTime =
            performance.now() -
            syncStart;

        console.log(
            "LiteBlock: rule synchronization completed",
            {
                syncTimeMs:
                    Number(
                        syncTime.toFixed(2)
                    )
            }
        );
        console.timeStamp(
            "LiteBlock: rule synchronization"
        );
    }


    /**
     * Enable or disable a rule category.
     */
    /**
 * Enable or disable a LiteBlock setting.
 */
    /**
 * Enable or disable a LiteBlock setting.
 */
    async setCategoryEnabled(
        setting:
            "protection"
            | "ads"
            | "trackers"
            | "videoAds",

        enabled: boolean

    ): Promise<void> {

        await this.settingsManager
            .setEnabled(
                setting,
                enabled
            );

        await this.syncCategorySettings();
    }


    /**
     * Get current category settings.
     */
    getCategorySettings() {

        return this.settingsManager
            .getSettings();
    }
    /**
 * Get LiteBlock diagnostics.
 */
    async getDiagnostics() {

        return await this.statsManager
            .getDiagnostics();
    }

    /**
 * Create high-priority DNR allow rules
 * for all allowlisted domains.
 */
    private buildAllowlistRules():
        chrome.declarativeNetRequest.Rule[] {

        const domains =
            this.allowlistManager.getDomains();


        return domains.map(
            (domain, index) => ({

                /*
                 * Keep allowlist IDs separate
                 * from normal LiteBlock rules.
                 *
                 * 90000+ = allowlist rules.
                 */
                id: 90000 + index + 1,

                /*
                 * Higher than our blocking rules.
                 */
                priority: 10000,

                action: {
                    type: "allow"
                },

                condition: {

                    /*
                     * Match requests originating
                     * from the allowed website.
                     */
                    initiatorDomains: [
                        domain
                    ]
                }
            })
        );
    }
    /**
     * Add a domain to the allowlist
     * and synchronize DNR rules.
     */
    async addAllowedDomain(
        domain: string
    ): Promise<void> {

        await this.allowlistManager
            .addDomain(domain);

        await this.syncCategorySettings();
    }
    /**
     * Remove a domain from the allowlist
     * and synchronize DNR rules.
     */
    async removeAllowedDomain(
        domain: string
    ): Promise<void> {

        await this.allowlistManager
            .removeDomain(domain);

        await this.syncCategorySettings();
    }

    async setPackEnabled(
        packId: string,
        enabled: boolean
    ): Promise<void> {

        const pack =
            this.packDatabase.getPackById(packId);

        if (!pack) {
            throw new Error(
                `Rule pack not found: ${packId}`
            );
        }

        await this.packDatabase.setPackEnabled(
            packId,
            enabled
        );

        const settings =
            await this.settingsManager.getSettings();

        if (!settings.protection) {
            return;
        }

        const categoryEnabled =
            pack.category === "ads"
                ? settings.ads
                : pack.category === "trackers"
                    ? settings.trackers
                    : settings.videoAds;

        if (!categoryEnabled) {
            return;
        }

        if (enabled) {
            await this.addRules(pack.rules);
        } else {
            await this.removeRules(
                pack.rules.map(rule => rule.id)
            );
        }
    }

    /**
     * Get the current allowlist.
     */
    getAllowedDomains(): string[] {

        return this.allowlistManager
            .getDomains();
    }
}