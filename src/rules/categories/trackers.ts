import type { LiteBlockRule } from "../../engine/types";

import {
    coreTrackerPack
} from "../packs/coreTrackerPack";


export const trackerRules: LiteBlockRule[] = [

    ...coreTrackerPack.rules

];