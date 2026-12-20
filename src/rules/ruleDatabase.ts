import type { LiteBlockRule } from "../engine/types";
import type { CategorySettings } from "../settings/categorySettings";

import { adsRules } from "./categories/ads";
import { trackerRules } from "./categories/trackers";
import { videoAdRules } from "./categories/videoads";

import { PackRegistry } from "./packs/packRegistry";

export type RuleCategory =
    | "ads"
    | "trackers"
    | "videoAds";

export class RuleDatabase {

    private registry: PackRegistry;

    constructor() {
        this.registry = new PackRegistry();
    }

    getPackRegistry(): PackRegistry {

        return this.registry;
    }
    getAllRules(): LiteBlockRule[] {

        return [
            ...adsRules,
            ...trackerRules,
            ...videoAdRules
        ];
    }

    getRulesByCategory(
        category: RuleCategory
    ): LiteBlockRule[] {

        switch (category) {

            case "ads":
                return [...adsRules];

            case "trackers":
                return [...trackerRules];

            case "videoAds":
                return [...videoAdRules];

            default:
                return [];
        }
    }

    getRuleById(
        id: number
    ): LiteBlockRule | undefined {

        return this
            .getAllRules()
            .find(rule => rule.id === id);
    }

    getRuleCount(): number {

        return this
            .getAllRules()
            .length;
    }

    getCategoryRuleCount(
        category: RuleCategory
    ): number {

        return this
            .getRulesByCategory(category)
            .length;
    }

    getEnabledRules(
        settings: CategorySettings,
        enabledPackIds: Set<string>
    ): LiteBlockRule[] {

        const rules: LiteBlockRule[] = [];

        /*
         * AD RULES
         */
        if (settings.ads) {

            const packedAdRuleIds =
                this.registry
                    .getRuleIdsByCategory("ads");

            rules.push(
                ...adsRules.filter(
                    rule =>
                        !packedAdRuleIds.has(rule.id)
                )
            );

            rules.push(
                ...this.registry
                    .getRulesByPackIds(
                        enabledPackIds
                    )
                    .filter(
                        rule =>
                            packedAdRuleIds.has(rule.id)
                    )
            );
        }

        /*
         * TRACKER RULES
         */
        if (settings.trackers) {

            const packedTrackerRuleIds =
                this.registry
                    .getRuleIdsByCategory("trackers");

            rules.push(
                ...trackerRules.filter(
                    rule =>
                        !packedTrackerRuleIds.has(rule.id)
                )
            );

            rules.push(
                ...this.registry
                    .getRulesByPackIds(
                        enabledPackIds
                    )
                    .filter(
                        rule =>
                            packedTrackerRuleIds.has(rule.id)
                    )
            );
        }

        /*
         * VIDEO AD RULES
         */
        if (settings.videoAds) {

            rules.push(...videoAdRules);
        }

        return rules;
    }

}