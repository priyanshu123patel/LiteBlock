import type { LiteBlockRule } from "../engine/types";

import { adsRules } from "./categories/ads";
import { trackerRules } from "./categories/trackers";
import { videoAdRules } from "./categories/videoads";

/**
 * All built-in LiteBlock rules.
 *
 * Individual categories are maintained separately
 * and combined here.
 */
export const defaultRules: LiteBlockRule[] = [
    ...adsRules,
    ...trackerRules,
    ...videoAdRules
];