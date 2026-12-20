import type { LiteBlockRule } from "../../engine/types";


export type RulePackCategory =
    | "ads"
    | "trackers"
    | "videoAds";


export interface RulePack {

    id: string;

    name: string;

    version: string;

    category: RulePackCategory;

    rules: LiteBlockRule[];

    updatedAt: string;
}