import { adsRules } from "./categories/ads";
import { trackerRules } from "./categories/trackers";
import { videoAdRules } from "./categories/videoads";
import { PackRegistry } from "./packs/packRegistry";
export class RuleDatabase {
    registry;
    constructor() {
        this.registry = new PackRegistry();
    }
    getPackRegistry() {
        return this.registry;
    }
    getAllRules() {
        return [
            ...adsRules,
            ...trackerRules,
            ...videoAdRules
        ];
    }
    getRulesByCategory(category) {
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
    getRuleById(id) {
        return this
            .getAllRules()
            .find(rule => rule.id === id);
    }
    getRuleCount() {
        return this
            .getAllRules()
            .length;
    }
    getCategoryRuleCount(category) {
        return this
            .getRulesByCategory(category)
            .length;
    }
    getEnabledRules(settings, enabledPackIds) {
        const rules = [];
        /*
         * AD RULES
         */
        if (settings.ads) {
            const packedAdRuleIds = this.registry
                .getRuleIdsByCategory("ads");
            rules.push(...adsRules.filter(rule => !packedAdRuleIds.has(rule.id)));
            rules.push(...this.registry
                .getRulesByPackIds(enabledPackIds)
                .filter(rule => packedAdRuleIds.has(rule.id)));
        }
        /*
         * TRACKER RULES
         */
        if (settings.trackers) {
            const packedTrackerRuleIds = this.registry
                .getRuleIdsByCategory("trackers");
            rules.push(...trackerRules.filter(rule => !packedTrackerRuleIds.has(rule.id)));
            rules.push(...this.registry
                .getRulesByPackIds(enabledPackIds)
                .filter(rule => packedTrackerRuleIds.has(rule.id)));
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
