export type LiteBlockResourceType =
    | "main_frame"
    | "sub_frame"
    | "stylesheet"
    | "script"
    | "image"
    | "font"
    | "object"
    | "xmlhttprequest"
    | "ping"
    | "media"
    | "websocket"
    | "other";

export type LiteBlockRuleType =
    | "block"
    | "allow";

export interface LiteBlockRule {
    id: number;
    priority: number;
    type: LiteBlockRuleType;
    urlFilter: string;
    resourceTypes: LiteBlockResourceType[];
}

export interface LiteBlockStats {
    matchedRules: number;
    lastUpdated: number;
}