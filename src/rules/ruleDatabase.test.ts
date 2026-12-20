import { RuleDatabase } from "./ruleDatabase";
import type { CategorySettings } from "../settings/categorySettings";
import {
    assert,
    assertEqual
} from "../engine/testUtils";


const database =
    new RuleDatabase();


const allEnabled: CategorySettings = {

    protection: true,

    ads: true,

    trackers: true,

    videoAds: true
};


// --------------------------------------------------
// Test 1 — Database contains rules
// --------------------------------------------------

const allRules =
    database.getAllRules();

assert(
    allRules.length > 0,
    "Rule database should contain rules."
);


// --------------------------------------------------
// Test 2 — Category counts
// --------------------------------------------------

assertEqual(
    database.getCategoryRuleCount("ads"),
    4,
    "Ads category should contain 4 defined rules."
);

assertEqual(
    database.getCategoryRuleCount("trackers"),
    3,
    "Trackers category should contain 3 defined rules."
);

assertEqual(
    database.getCategoryRuleCount("videoAds"),
    1,
    "Video Ads category should contain 1 defined rule."
);


// --------------------------------------------------
// Test 3 — All packs enabled
// --------------------------------------------------

const enabledPackIds =
    new Set<string>([
        "core-ads",
        "core-trackers"
    ]);


const enabledRules =
    database.getEnabledRules(
        allEnabled,
        enabledPackIds
    );


assertEqual(
    enabledRules.length,
    8,
    "All enabled configuration should produce 8 active rules."
);


// --------------------------------------------------
// Test 4 — Core Ads disabled
// --------------------------------------------------

const adsDisabledPackIds =
    new Set<string>([
        "core-trackers"
    ]);


const reducedRules =
    database.getEnabledRules(
        allEnabled,
        adsDisabledPackIds
    );


assertEqual(
    reducedRules.length,
    5,
    "Disabling Core Ads should leave 5 active rules."
);


// --------------------------------------------------
// Test 5 — Both packs disabled
// --------------------------------------------------

const noCorePacks =
    new Set<string>();


const minimalRules =
    database.getEnabledRules(
        allEnabled,
        noCorePacks
    );


assertEqual(
    minimalRules.length,
    2,
    "Disabling both core packs should leave 2 active rules."
);


// --------------------------------------------------
// Test 6 — Ads category disabled
// --------------------------------------------------

const adsCategoryDisabled: CategorySettings = {

    ...allEnabled,

    ads: false
};


const noAdsRules =
    database.getEnabledRules(
        adsCategoryDisabled,
        enabledPackIds
    );


assert(
    !noAdsRules.some(
        rule =>
            rule.id >= 1100 &&
            rule.id < 1200
    ),
    "Ads rules should be absent when Ads is disabled."
);


// --------------------------------------------------
// Test 7 — Video Ads category disabled
// --------------------------------------------------

const videoCategoryDisabled: CategorySettings = {

    ...allEnabled,

    videoAds: false
};


const noVideoRules =
    database.getEnabledRules(
        videoCategoryDisabled,
        enabledPackIds
    );


assert(
    !noVideoRules.some(
        rule =>
            rule.id >= 3000 &&
            rule.id < 4000
    ),
    "Video Ads rules should be absent when Video Ads is disabled."
);


console.log(
    "LiteBlock RuleDatabase tests: PASSED"
);