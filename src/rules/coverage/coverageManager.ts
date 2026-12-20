import type {
    CategorySettings
} from "../../settings/categorySettings";

import type {
    CoverageSummary,
    RuleCoverage
} from "./coverageTypes";

import {
    RuleDatabase
} from "../ruleDatabase";

export class CoverageManager {

    private readonly ruleDatabase: RuleDatabase;

    constructor(
        ruleDatabase: RuleDatabase
    ) {

        this.ruleDatabase =
            ruleDatabase;
    }

    getCoverage(
        settings: CategorySettings,
        enabledPackIds: Set<string>
    ): CoverageSummary {

        const categories: RuleCoverage[] = [];

        const categoryDefinitions: Array<{
            category:
            | "ads"
            | "trackers"
            | "videoAds";

            enabled: boolean;
        }> = [

                {
                    category: "ads",
                    enabled: settings.ads
                },

                {
                    category: "trackers",
                    enabled: settings.trackers
                },

                {
                    category: "videoAds",
                    enabled: settings.videoAds
                }

            ];

        const activeRules =
            this.ruleDatabase.getEnabledRules(
                settings,
                enabledPackIds
            );

        for (
            const definition
            of categoryDefinitions
        ) {

            let availableRuleCount = 0;

            let categoryRuleIds =
                new Set<number>();

            

                availableRuleCount =
                    this.ruleDatabase
                        .getCategoryRuleCount(
                            definition.category
                        );

                categoryRuleIds =
                    new Set(
                        this.ruleDatabase
                            .getRulesByCategory(
                                definition.category
                            )
                            .map(
                                rule => rule.id
                            )
                    );
            

            const activeRuleCount = activeRules.filter(
                        rule =>
                            categoryRuleIds.has(
                                rule.id
                            )
                    ).length;

            categories.push({

                category:
                    definition.category,

                availableRuleCount,

                activeRuleCount,

                enabled:
                    definition.enabled

            });
        }

        return {

            availableRules:
                categories.reduce(
                    (
                        total,
                        category
                    ) =>
                        total +
                        category.availableRuleCount,
                    0
                ),

            activeRules:
                activeRules.length,

            categories

        };
    }
}