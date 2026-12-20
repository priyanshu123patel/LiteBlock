import { coreAdPack } from "./coreAdPack";
import { coreTrackerPack } from "./coreTrackerPack";
import { PackValidator } from "../packValidator";
export class PackRegistry {
    packs = [
        coreAdPack,
        coreTrackerPack
    ];
    validator;
    constructor() {
        this.validator = new PackValidator();
    }
    /**
     * Return every registered rule pack.
     */
    getAllPacks() {
        return [...this.packs];
    }
    /**
     * Find a registered pack by ID.
     */
    getPackById(id) {
        return this.packs.find(pack => pack.id === id);
    }
    /**
     * Return all rules belonging to
     * the supplied pack IDs.
     */
    getRulesByPackIds(packIds) {
        const rules = [];
        for (const pack of this.packs) {
            if (!packIds.has(pack.id)) {
                continue;
            }
            rules.push(...pack.rules);
        }
        return rules;
    }
    /**
     * Return all rule IDs belonging to
     * packs in the supplied category.
     */
    getRuleIdsByCategory(category) {
        const ruleIds = new Set();
        for (const pack of this.packs) {
            if (pack.category !== category) {
                continue;
            }
            for (const rule of pack.rules) {
                ruleIds.add(rule.id);
            }
        }
        return ruleIds;
    }
    /**
     * Validate the complete registry.
     */
    validate() {
        const result = this.validator.validateAll(this.packs);
        if (!result.valid) {
            throw new Error(`LiteBlock pack registry validation failed: ${result.errors.join("; ")}`);
        }
        console.log("LiteBlock: pack registry validated successfully.");
    }
}
