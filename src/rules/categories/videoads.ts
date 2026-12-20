import type { LiteBlockRule } from "../../engine/types";

export const videoAdRules: LiteBlockRule[] = [

    {
        id: 3001,

        priority: 1,

        type: "block",

        urlFilter:
            "liteblock-video-ad-test",

        resourceTypes: [
            "script",
            "xmlhttprequest",
            "media"
        ]
    }

];