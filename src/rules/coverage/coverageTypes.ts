import type { RuleCategory } from "../ruleDatabase";

export type CoverageCategory =
    | RuleCategory

export interface RuleCoverage {

    category: CoverageCategory;

    availableRuleCount: number;

    activeRuleCount: number;

    enabled: boolean;
}

export interface CoverageSummary {

    availableRules: number;

    activeRules: number;

    categories: RuleCoverage[];
}