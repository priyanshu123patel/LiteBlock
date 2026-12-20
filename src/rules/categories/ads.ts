import type { LiteBlockRule } from "../../engine/types";

import { coreAdPack } from "../packs/coreAdPack";


export const adsRules: LiteBlockRule[] = [

    {
        id: 1001,
        priority: 1,
        type: "block",
        urlFilter: "liteblock-dynamic-test-ad",
        resourceTypes: [
            "script"
        ]
    },

    ...coreAdPack.rules
];