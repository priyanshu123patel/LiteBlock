import type { LiteBlockRule } from "../../engine/types";

import type { RulePack } from "./packTypes";


const rules: LiteBlockRule[] = [

    {
        id: 2101,
        priority: 1,
        type: "block",
        urlFilter: "||google-analytics.com^",
        resourceTypes: [
            "script",
            "xmlhttprequest",
            "ping"
        ]
    },

    {
        id: 2102,
        priority: 1,
        type: "block",
        urlFilter: "||googletagmanager.com^",
        resourceTypes: [
            "script"
        ]
    },

    {
        id: 2103,
        priority: 1,
        type: "block",
        urlFilter: "||hotjar.com^",
        resourceTypes: [
            "script",
            "xmlhttprequest",
            "image"
        ]
    }
];


export const coreTrackerPack: RulePack = {

    id: "core-trackers",

    name: "LiteBlock Core Trackers",

    version: "1.0.0",

    category: "trackers",

    rules,

    updatedAt: "2026-09-03"
};