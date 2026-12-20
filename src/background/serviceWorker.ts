import { RuleManager } from "../engine/ruleManager";
import { StatsManager } from "../engine/statsManager";
import { RuleDatabase } from "../rules/ruleDatabase";
import { PerformanceMonitor } from "../engine/performanceMonitor";
import { PackDatabase } from "../rules/packDatabase";
import { CoverageManager } from "../rules/coverage/coverageManager";

console.log(
    "LiteBlock background service worker started."
);
const packDatabase =
    new PackDatabase();


const statsManager =
    new StatsManager();

const ruleDatabase =
    new RuleDatabase();

const ruleManager =
    new RuleManager(
        packDatabase,
        ruleDatabase,
        statsManager
    );
const performanceMonitor =
    new PerformanceMonitor();

const coverageManager =
    new CoverageManager(
        ruleDatabase
    );


chrome.declarativeNetRequest.getDynamicRules().then(rules => {
    console.table(
        rules.map(rule => ({
            id: rule.id,
            action: rule.action.type,
            filter: rule.condition.urlFilter,
            resources: rule.condition.resourceTypes?.join(", ")
        }))
    );
});
chrome.runtime.onInstalled.addListener(() => {

    console.log(
        "LiteBlock installed successfully."
    );
});

chrome.declarativeNetRequest.onRuleMatchedDebug
    .addListener((info) => {

        console.log(
            "🚫 LiteBlock RULE MATCHED:",
            info
        );
    });

async function initializeRules(): Promise<void> {
    const settings =
        ruleManager.getCategorySettings();

    const enabledPackIds =
        new Set(
            packDatabase
                .getEnabledPacks()
                .map(
                    (pack) => pack.id
                )
        );

    const rules =
        ruleDatabase.getEnabledRules(
            settings,
            enabledPackIds
        );

    console.log(
        "LiteBlock database rules:",
        rules
    );

    console.log(
        "LiteBlock rule count:",
        ruleDatabase.getRuleCount()
    );

    console.log(
        "LiteBlock category counts:",
        {
            ads:
                ruleDatabase.getCategoryRuleCount(
                    "ads"
                ),

            trackers:
                ruleDatabase.getCategoryRuleCount(
                    "trackers"
                ),

            videoAds:
                ruleDatabase.getCategoryRuleCount(
                    "videoAds"
                )
        }
    );

    if (rules.length === 0) {

        console.log(
            "LiteBlock: no dynamic rules to install."
        );

        return;
    }

    await ruleManager.addRules(rules);

    console.log(
        `LiteBlock: ${rules.length} database rule(s) installed.`
    );
}

async function initialize(): Promise<void> {
    const startupStart =
        performance.now();
    const rulesets =
        await chrome.declarativeNetRequest
            .getEnabledRulesets();

    console.log(
        "Enabled LiteBlock rulesets:",
        rulesets
    );

    await ruleManager.initialize();

    packDatabase.validatePacks();

    ruleDatabase
        .getPackRegistry()
        .validate();

    await initializeRules();

    const dynamicRules =
        await ruleManager.getRules();

    console.log(
        "LiteBlock dynamic rules:",
        dynamicRules
    );

    const stats =
        await statsManager.getStats();

    console.log(
        "LiteBlock statistics:",
        stats
    );

    const startupTime =
        performance.now() -
        startupStart;

    console.log(
        "LiteBlock: startup initialization completed",
        {
            startupTimeMs:
                Number(
                    startupTime.toFixed(2)
                )
        }
    );
}

initialize().catch((error) => {

    console.error(
        "LiteBlock initialization failed:",
        error
    );
});

chrome.runtime.onMessage.addListener(
    (message, _sender, sendResponse) => {

        if (message.type === "LITEBLOCK_GET_SETTINGS") {

            try {

                const settings =
                    ruleManager.getCategorySettings();

                sendResponse({
                    success: true,
                    settings
                });

            } catch (error) {

                console.error(
                    "LiteBlock settings error:",
                    error
                );

                sendResponse({
                    success: false
                });
            }

            return true;
        }


        if (message.type === "LITEBLOCK_GET_RULES") {

            ruleManager
                .getRules()
                .then((rules) => {

                    sendResponse({
                        success: true,
                        rules
                    });

                })
                .catch((error) => {

                    console.error(
                        "LiteBlock rules error:",
                        error
                    );

                    sendResponse({
                        success: false
                    });
                });

            return true;
        }
        if (
            message.type ===
            "LITEBLOCK_GET_DIAGNOSTICS"
        ) {
            coverage: coverageManager.getCoverage(
                ruleManager.getCategorySettings(),
                new Set(
                    packDatabase
                        .getEnabledPacks()
                        .map(pack => pack.id)
                )
            ),
                ruleManager
                    .getDiagnostics()
                    .then((diagnostics) => {

                        sendResponse({
                            success: true,
                            diagnostics
                        });

                    })
                    .catch((error) => {

                        console.error(
                            "LiteBlock diagnostics error:",
                            error
                        );

                        sendResponse({
                            success: false,
                            error: String(error)
                        });
                    });

            return true;
        }

        if (message.type === "LITEBLOCK_SET_CATEGORY") {

            const category =
                message.category;

            const enabled =
                message.enabled;

            ruleManager
                .setCategoryEnabled(
                    category,
                    enabled
                )
                .then(() => {

                    sendResponse({
                        success: true
                    });

                })
                .catch((error) => {

                    console.error(
                        "LiteBlock category error:",
                        error
                    );

                    sendResponse({
                        success: false,
                        error: String(error)
                    });
                });

            return true;
        }
        // --------------------------------------------------
        // Get Allowlist
        // --------------------------------------------------

        if (
            message.type ===
            "LITEBLOCK_GET_ALLOWLIST"
        ) {

            try {

                sendResponse({

                    success: true,

                    domains:
                        ruleManager
                            .getAllowedDomains()

                });

            } catch (error) {

                console.error(
                    "LiteBlock allowlist error:",
                    error
                );

                sendResponse({

                    success: false,

                    error: String(error)

                });
            }

            return true;
        }
        // --------------------------------------------------
        // Add Allowed Domain
        // --------------------------------------------------

        if (
            message.type ===
            "LITEBLOCK_ADD_ALLOWED_DOMAIN"
        ) {

            ruleManager
                .addAllowedDomain(
                    message.domain
                )

                .then(() => {

                    sendResponse({

                        success: true,

                        domains:
                            ruleManager
                                .getAllowedDomains()

                    });

                })

                .catch((error) => {

                    console.error(
                        "LiteBlock allowlist add error:",
                        error
                    );

                    sendResponse({

                        success: false,

                        error: String(error)

                    });
                });

            return true;
        }
        // --------------------------------------------------
        // Remove Allowed Domain
        // --------------------------------------------------

        if (
            message.type ===
            "LITEBLOCK_REMOVE_ALLOWED_DOMAIN"
        ) {

            ruleManager
                .removeAllowedDomain(
                    message.domain
                )

                .then(() => {

                    sendResponse({

                        success: true,

                        domains:
                            ruleManager
                                .getAllowedDomains()

                    });

                })

                .catch((error) => {

                    console.error(
                        "LiteBlock allowlist remove error:",
                        error
                    );

                    sendResponse({

                        success: false,

                        error: String(error)

                    });
                });

            return true;
        }
        if (
            message.type ===
            "LITEBLOCK_GET_PERFORMANCE"
        ) {

            performanceMonitor
                .capture()
                .then((snapshot) => {

                    sendResponse({

                        success: true,

                        snapshot

                    });

                })

                .catch((error) => {

                    console.error(
                        "LiteBlock performance error:",
                        error
                    );

                    sendResponse({

                        success: false,

                        error: String(error)

                    });
                });


            return true;
        }
        if (
            message.type ===
            "LITEBLOCK_RECORD_BENCHMARK"
        ) {

            performanceMonitor
                .recordBenchmark(
                    message.name
                )
                .then((result) => {

                    sendResponse({

                        success: true,

                        result

                    });

                })
                .catch((error) => {

                    console.error(
                        "LiteBlock benchmark error:",
                        error
                    );

                    sendResponse({

                        success: false,

                        error: String(error)

                    });
                });


            return true;
        }
        if (
            message.type ===
            "LITEBLOCK_GET_BENCHMARKS"
        ) {

            sendResponse({

                success: true,

                results:
                    performanceMonitor
                        .getBenchmarkResults()

            });

            return true;
        }
        if (
            message.type ===
            "LITEBLOCK_CLEAR_BENCHMARKS"
        ) {

            performanceMonitor
                .clearBenchmarks();


            sendResponse({

                success: true

            });


            return true;
        }
        if (
            message.type ===
            "LITEBLOCK_COMPARE_BENCHMARKS"
        ) {

            try {

                const results =
                    performanceMonitor
                        .getBenchmarkResults();


                const baseline =
                    results.find(
                        (result) =>
                            result.name ===
                            message.baseline
                    );


                const comparison =
                    results.find(
                        (result) =>
                            result.name ===
                            message.comparison
                    );


                if (
                    !baseline ||
                    !comparison
                ) {

                    throw new Error(
                        "Benchmark result not found."
                    );
                }


                const report =
                    performanceMonitor
                        .compareBenchmarks(
                            baseline,
                            comparison
                        );


                sendResponse({

                    success: true,

                    report
                });


            } catch (error) {

                console.error(
                    "LiteBlock benchmark comparison error:",
                    error
                );


                sendResponse({

                    success: false,

                    error: String(error)
                });
            }


            return true;
        }
        // --------------------------------------------------
        // Get Rule Packs
        // --------------------------------------------------

        if (
            message.type ===
            "LITEBLOCK_GET_PACKS"
        ) {

            try {

                const packs =
                    packDatabase.getAllPacks();


                sendResponse({

                    success: true,

                    packs:
                        packs.map(
                            (pack) => ({

                                id:
                                    pack.id,

                                name:
                                    pack.name,

                                version:
                                    pack.version,

                                category:
                                    pack.category,

                                ruleCount:
                                    pack.rules.length,

                                updatedAt:
                                    pack.updatedAt
                            })
                        )
                });

            } catch (error) {

                console.error(
                    "LiteBlock pack database error:",
                    error
                );


                sendResponse({

                    success: false,

                    error:
                        String(error)
                });
            }


            return true;
        }
        // --------------------------------------------------
        // Get Rule Pack States
        // --------------------------------------------------

        if (
            message.type ===
            "LITEBLOCK_GET_PACK_STATES"
        ) {

            try {

                const packs =
                    packDatabase.getAllPacks();

                sendResponse({

                    success: true,

                    packs:
                        packs.map(
                            (pack) => ({

                                id:
                                    pack.id,

                                name:
                                    pack.name,

                                version:
                                    pack.version,

                                category:
                                    pack.category,

                                ruleCount:
                                    pack.rules.length,

                                updatedAt:
                                    pack.updatedAt,

                                enabled:
                                    packDatabase
                                        .isPackEnabled(
                                            pack.id
                                        )

                            })
                        )

                });

            } catch (error) {

                console.error(
                    "LiteBlock pack state error:",
                    error
                );

                sendResponse({

                    success: false,

                    error:
                        String(error)

                });
            }

            return true;
        }
        if (
            message.type ===
            "LITEBLOCK_SET_PACK"
        ) {

            ruleManager
                .setPackEnabled(
                    message.packId,
                    message.enabled
                )
                .then(() => {

                    sendResponse({

                        success: true,

                        packId:
                            message.packId,

                        enabled:
                            message.enabled

                    });

                })
                .catch((error) => {

                    console.error(
                        "LiteBlock pack update error:",
                        error
                    );

                    sendResponse({

                        success: false,

                        error:
                            String(error)

                    });

                });


            return true;
        }

        if (message.type === "LITEBLOCK_GET_COVERAGE") {

            const settings =
                ruleManager.getCategorySettings();

            const enabledPacks =
                packDatabase.getEnabledPacks();

            const enabledPackIds =
                new Set(
                    enabledPacks.map(
                        pack => pack.id
                    )
                );

            return Promise.resolve(
                coverageManager.getCoverage(
                    settings,
                    enabledPackIds
                )
            );
        }
    }

);
chrome.declarativeNetRequest.onRuleMatchedDebug.addListener(
    (info) => {
        console.log(
            "LiteBlock DNR MATCH:",
            {
                ruleId: info.rule.ruleId,
                tabId: info.request.tabId,
                url: info.request.url,
                type: info.request.type
            }
        );
    }
);