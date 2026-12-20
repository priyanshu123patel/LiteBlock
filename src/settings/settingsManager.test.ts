import "../engine/testChromeStorage";

import {
    clearTestStorage
} from "../engine/testChromeStorage";

import {
    SettingsManager
} from "./settingsManager";

import {
    assert,
    assertEqual
} from "../engine/testUtils";


async function run(): Promise<void> {

    clearTestStorage();

    const manager =
        new SettingsManager();


    // ----------------------------------------------
    // Test 1 — Initialization
    // ----------------------------------------------

    await manager.initialize();

    const initial =
        manager.getSettings();


    assert(
        initial.protection === true,
        "Protection should default to enabled."
    );

    assert(
        initial.ads === true,
        "Ads should default to enabled."
    );

    assert(
        initial.trackers === true,
        "Trackers should default to enabled."
    );

    assert(
        initial.videoAds === true,
        "Video Ads should default to enabled."
    );


    // ----------------------------------------------
    // Test 2 — Change a setting
    // ----------------------------------------------

    await manager.setEnabled(
        "ads",
        false
    );

    const changed =
        manager.getSettings();


    assertEqual(
        changed.ads,
        false,
        "Ads should be disabled."
    );


    // ----------------------------------------------
    // Test 3 — Persistence
    // ----------------------------------------------

    const secondManager =
        new SettingsManager();

    await secondManager.initialize();

    const persisted =
        secondManager.getSettings();


    assertEqual(
        persisted.ads,
        false,
        "Disabled Ads setting should persist."
    );


    // ----------------------------------------------
    // Test 4 — Restore setting
    // ----------------------------------------------

    await secondManager.setEnabled(
        "ads",
        true
    );


    assertEqual(
        secondManager.getSettings().ads,
        true,
        "Ads should be re-enabled."
    );


    // ----------------------------------------------
    // Test 5 — isEnabled()
    // ----------------------------------------------

    assertEqual(
        secondManager.isEnabled("ads"),
        true,
        "Ads should report as enabled."
    );

    assertEqual(
        secondManager.isEnabled("trackers"),
        true,
        "Trackers should report as enabled."
    );


    console.log(
        "LiteBlock SettingsManager tests: PASSED"
    );
}


void run();