import type { LiteBlockStats } from "./types";

export type DiagnosticCategory =
    | "ads"
    | "trackers"
    | "videoAds"
    | "unknown";


export interface RuleMatchDiagnostic {

    ruleId: number;

    rulesetId: string;

    matchCount: number;

    category: DiagnosticCategory;
}


export interface CategoryStatistics {

    ads: number;

    trackers: number;

    videoAds: number;

    unknown: number;

    total: number;
}


export interface LiteBlockDiagnostics {

    totalMatches: number;

    categories: CategoryStatistics;

    rules: RuleMatchDiagnostic[];

    generatedAt: number;
}


export class StatsManager {

    /**
     * Get raw matched-rule information from DNR.
     *
     * This is queried only when diagnostics are requested.
     */
    async getMatchedRuleInfo(): Promise<
        chrome.declarativeNetRequest.MatchedRuleInfo[]
    > {

        const result =
            await chrome.declarativeNetRequest
                .getMatchedRules({});

        return result.rulesMatchedInfo;
    }


    /**
     * Get basic LiteBlock statistics.
     */
    async getStats(): Promise<LiteBlockStats> {

        const matches =
            await this.getMatchedRuleInfo();

        return {

            matchedRules:
                matches.length,

            lastUpdated:
                Date.now()
        };
    }


    /**
     * Determine the LiteBlock category from
     * our rule ID convention.
     */
    private getCategory(
        ruleId: number
    ): DiagnosticCategory {

        if (
            ruleId >= 1000 &&
            ruleId < 2000
        ) {
            return "ads";
        }

        if (
            ruleId >= 2000 &&
            ruleId < 3000
        ) {
            return "trackers";
        }

        if (
            ruleId >= 3000 &&
            ruleId < 4000
        ) {
            return "videoAds";
        }

        return "unknown";
    }


    /**
     * Build grouped diagnostics.
     */
    async getDiagnostics(): Promise<LiteBlockDiagnostics> {

        const matches =
            await this.getMatchedRuleInfo();


        const grouped =
            new Map<
                string,
                RuleMatchDiagnostic
            >;


        for (const match of matches) {

            const ruleId =
                match.rule.ruleId;

            const rulesetId =
                match.rule.rulesetId;

            const category =
                this.getCategory(ruleId);

            const key =
                `${rulesetId}:${ruleId}`;


            const existing =
                grouped.get(key);


            if (existing) {

                existing.matchCount += 1;

            } else {

                grouped.set(
                    key,
                    {
                        ruleId,
                        rulesetId,
                        matchCount: 1,
                        category
                    }
                );
            }
        }


        const rules =
            Array.from(
                grouped.values()
            ).sort(
                (a, b) =>
                    b.matchCount -
                    a.matchCount
            );


        const categories:
            CategoryStatistics = {

            ads: 0,

            trackers: 0,

            videoAds: 0,

            unknown: 0,

            total: matches.length
        };


        for (const rule of rules) {

            categories[
                rule.category
            ] += rule.matchCount;
        }


        return {

            totalMatches:
                matches.length,

            categories,

            rules,

            generatedAt:
                Date.now()
        };
    }
}