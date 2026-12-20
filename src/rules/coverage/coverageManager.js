export class CoverageManager {
    ruleDatabase;
    constructor(ruleDatabase) {
        this.ruleDatabase =
            ruleDatabase;
    }
    getCoverage(settings, enabledPackIds) {
        const categories = [];
        const categoryDefinitions = [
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
        const activeRules = this.ruleDatabase.getEnabledRules(settings, enabledPackIds);
        for (const definition of categoryDefinitions) {
            let availableRuleCount = 0;
            let categoryRuleIds = new Set();
            availableRuleCount =
                this.ruleDatabase
                    .getCategoryRuleCount(definition.category);
            categoryRuleIds =
                new Set(this.ruleDatabase
                    .getRulesByCategory(definition.category)
                    .map(rule => rule.id));
            const activeRuleCount = activeRules.filter(rule => categoryRuleIds.has(rule.id)).length;
            categories.push({
                category: definition.category,
                availableRuleCount,
                activeRuleCount,
                enabled: definition.enabled
            });
        }
        return {
            availableRules: categories.reduce((total, category) => total +
                category.availableRuleCount, 0),
            activeRules: activeRules.length,
            categories
        };
    }
}
