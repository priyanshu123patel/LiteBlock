const rules = [
    {
        id: 1101,
        priority: 1,
        type: "block",
        urlFilter: "||doubleclick.net^",
        resourceTypes: [
            "script",
            "image",
            "xmlhttprequest",
            "sub_frame"
        ]
    },
    {
        id: 1102,
        priority: 1,
        type: "block",
        urlFilter: "||googlesyndication.com^",
        resourceTypes: [
            "script",
            "image",
            "xmlhttprequest",
            "sub_frame"
        ]
    },
    {
        id: 1103,
        priority: 1,
        type: "block",
        urlFilter: "||googleadservices.com^",
        resourceTypes: [
            "script",
            "image",
            "xmlhttprequest",
            "sub_frame"
        ]
    }
];
export const coreAdPack = {
    id: "core-ads",
    name: "LiteBlock Core Ads",
    version: "1.0.0",
    category: "ads",
    rules,
    updatedAt: "2026-09-03"
};
