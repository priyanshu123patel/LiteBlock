import "../engine/testChromeStorage";

import {
    clearTestStorage
} from "../engine/testChromeStorage";

import {
    PackDatabase
} from "./packDatabase";

import {
    assert,
    assertEqual
} from "../engine/testUtils";


async function run(): Promise<void> {

    clearTestStorage();

    const database =
        new PackDatabase();


    // ----------------------------------------------
    // Test 1 — Initialize
    // ----------------------------------------------

    await database.initialize();

    const packs =
        database.getAllPacks();

    assert(
        packs.length >= 2,
        "Pack database should contain registered packs."
    );


    // ----------------------------------------------
    // Test 2 — All packs enabled by default
    // ----------------------------------------------

    const enabled =
        database.getEnabledPacks();

    assertEqual(
        enabled.length,
        packs.length,
        "All registered packs should be enabled initially."
    );


    // ----------------------------------------------
    // Test 3 — Disable Core Ads
    // ----------------------------------------------

    await database.setPackEnabled(
        "core-ads",
        false
    );

    assert(
        !database.isPackEnabled(
            "core-ads"
        ),
        "Core Ads should be disabled."
    );


    // ----------------------------------------------
    // Test 4 — Core Trackers remains enabled
    // ----------------------------------------------

    assert(
        database.isPackEnabled(
            "core-trackers"
        ),
        "Core Trackers should remain enabled."
    );


    // ----------------------------------------------
    // Test 5 — Persistence
    // ----------------------------------------------

    const secondDatabase =
        new PackDatabase();

    await secondDatabase.initialize();

    assert(
        !secondDatabase.isPackEnabled(
            "core-ads"
        ),
        "Core Ads disabled state should persist."
    );


    // ----------------------------------------------
    // Test 6 — Restore Core Ads
    // ----------------------------------------------

    await secondDatabase.setPackEnabled(
        "core-ads",
        true
    );

    assert(
        secondDatabase.isPackEnabled(
            "core-ads"
        ),
        "Core Ads should be restored."
    );


    // ----------------------------------------------
    // Test 7 — Unknown pack should fail
    // ----------------------------------------------

    let failed = false;

    try {

        await secondDatabase.setPackEnabled(
            "does-not-exist",
            true
        );

    } catch {

        failed = true;
    }

    assert(
        failed,
        "Unknown pack ID should throw an error."
    );


    console.log(
        "LiteBlock PackDatabase tests: PASSED"
    );
}


void run();