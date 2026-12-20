import {
    PackRegistry
} from "./packRegistry";

import {
    assert,
    assertEqual
} from "../../engine/testUtils";


const registry =
    new PackRegistry();


// --------------------------------------------------
// Test 1 — Registry contains packs
// --------------------------------------------------

const packs =
    registry.getAllPacks();

assert(
    packs.length >= 2,
    "Registry should contain at least two packs."
);


// --------------------------------------------------
// Test 2 — Core Ads lookup
// --------------------------------------------------

const coreAds =
    registry.getPackById(
        "core-ads"
    );

assert(
    coreAds !== undefined,
    "Core Ads pack should be registered."
);


// --------------------------------------------------
// Test 3 — Core Trackers lookup
// --------------------------------------------------

const coreTrackers =
    registry.getPackById(
        "core-trackers"
    );

assert(
    coreTrackers !== undefined,
    "Core Trackers pack should be registered."
);


// --------------------------------------------------
// Test 4 — Unknown pack
// --------------------------------------------------

const unknownPack =
    registry.getPackById(
        "does-not-exist"
    );

assert(
    unknownPack === undefined,
    "Unknown pack should return undefined."
);


// --------------------------------------------------
// Test 5 — Pack rules
// --------------------------------------------------

const rules =
    registry.getRulesByPackIds(
        new Set([
            "core-ads"
        ])
    );

assertEqual(
    rules.length,
    3,
    "Core Ads should provide 3 rules."
);


// --------------------------------------------------
// Test 6 — Category rule IDs
// --------------------------------------------------

const adRuleIds =
    registry.getRuleIdsByCategory(
        "ads"
    );

assertEqual(
    adRuleIds.size,
    3,
    "Registered Ads packs should provide 3 rule IDs."
);


console.log(
    "LiteBlock PackRegistry tests: PASSED"
);