"use strict";

import "./theme.js";


/* ================================================== */
/* Types                                              */
/* ================================================== */

type Category =
    | "protection"
    | "ads"
    | "trackers"
    | "videoAds";


interface CategorySettings {

    protection: boolean;

    ads: boolean;

    trackers: boolean;

    videoAds: boolean;
}


interface DiagnosticsCategories {

    ads: number;

    trackers: number;

    videoAds: number;

    unknown: number;

    total: number;
}


interface DiagnosticsResponse {

    totalMatches: number;

    categories: DiagnosticsCategories;

    rules: unknown[];

    generatedAt: number;
}


interface BenchmarkSnapshot {

    timestamp: number;

    ruleCount: number;

    memoryUsed?: number;

    memoryTotal?: number;

    ruleQueryTimeMs?: number;

    snapshotTimeMs?: number;
}


interface BenchmarkResult {

    name: string;

    snapshot: BenchmarkSnapshot;
}


interface RulePackInfo {

    id: string;

    name: string;

    version: string;

    category: string;

    ruleCount: number;

    updatedAt: string;
}

interface CoverageCategory {

    category:
    | "ads"
    | "trackers"
    | "videoAds"

    availableRuleCount: number;

    activeRuleCount: number;

    enabled: boolean;
}


interface CoverageSummary {

    availableRules: number;

    activeRules: number;

    categories: CoverageCategory[];
}

/* ================================================== */
/* DOM Elements                                       */
/* ================================================== */

const protectionToggle =
    document.getElementById(
        "protectionToggle"
    ) as HTMLInputElement;


const adsToggle =
    document.getElementById(
        "adsToggle"
    ) as HTMLInputElement;


const trackersToggle =
    document.getElementById(
        "trackersToggle"
    ) as HTMLInputElement;


const videoAdsToggle =
    document.getElementById(
        "videoAdsToggle"
    ) as HTMLInputElement;


const ruleCount =
    document.getElementById(
        "ruleCount"
    ) as HTMLElement;


const message =
    document.getElementById(
        "message"
    ) as HTMLElement;


const adsBlocked =
    document.getElementById(
        "adsBlocked"
    ) as HTMLElement;


const trackersBlocked =
    document.getElementById(
        "trackersBlocked"
    ) as HTMLElement;


const videoAdsBlocked =
    document.getElementById(
        "videoAdsBlocked"
    ) as HTMLElement;


const totalBlocked =
    document.getElementById(
        "totalBlocked"
    ) as HTMLElement;


const currentSite =
    document.getElementById(
        "currentSite"
    ) as HTMLElement;


const allowSiteButton =
    document.getElementById(
        "allowSiteButton"
    ) as HTMLButtonElement;


const removeSiteButton =
    document.getElementById(
        "removeSiteButton"
    ) as HTMLButtonElement;


const performanceRules =
    document.getElementById(
        "performanceRules"
    ) as HTMLElement;


const memoryUsed =
    document.getElementById(
        "memoryUsed"
    ) as HTMLElement;

const baselineBenchmarkButton =
    document.getElementById(
        "baselineBenchmarkButton"
    ) as HTMLButtonElement;


const fullBenchmarkButton =
    document.getElementById(
        "fullBenchmarkButton"
    ) as HTMLButtonElement;


const reducedBenchmarkButton =
    document.getElementById(
        "reducedBenchmarkButton"
    ) as HTMLButtonElement;


const compareBenchmarkButton =
    document.getElementById(
        "compareBenchmarkButton"
    ) as HTMLButtonElement;


const benchmarkReport =
    document.getElementById(
        "benchmarkReport"
    ) as HTMLElement;

const benchmarkResults =
    document.getElementById(
        "benchmarkResults"
    ) as HTMLElement;

const clearBenchmarkButton =
    document.getElementById(
        "clearBenchmarkButton"
    ) as HTMLButtonElement;

const rulePacks =
    document.getElementById(
        "rulePacks"
    ) as HTMLElement;

const ruleCoverage =
    document.getElementById(
        "ruleCoverage"
    ) as HTMLElement;

const allowlistDomains =
    document.getElementById(
        "allowlistDomains"
    ) as HTMLElement;


const allowlistToggleButton =
    document.getElementById(
        "allowlistToggleButton"
    ) as HTMLButtonElement;

let allowlistExpanded = false;
let cachedAllowlistDomains: string[] = [];

let activeDomain = "";


/* ================================================== */
/* Message Helper                                     */
/* ================================================== */

function showMessage(
    text: string
): void {

    if (!message) {

        console.warn(
            "LiteBlock: message element not found."
        );

        return;
    }


    message.textContent = text;


    setTimeout(() => {

        if (message) {

            message.textContent = "";
        }

    }, 1500);
}

function updateCategoryToggleState(
    protectionEnabled: boolean
): void {

    const categoryToggles = [
        adsToggle,
        trackersToggle,
        videoAdsToggle
    ];

    const disabled = !protectionEnabled;

    categoryToggles.forEach(
        (toggle) => {

            toggle.disabled = disabled;

            const switchElement =
                toggle.closest(".switch");

            if (switchElement) {

                switchElement.classList.toggle(
                    "switch-disabled",
                    disabled
                );
            }
        }
    );
}
/* ================================================== */
/* Allowlist UI                                       */
/* ================================================== */

function updateAllowlistButtons(
    isAllowed: boolean
): void {

    allowSiteButton.disabled =
        !activeDomain || isAllowed;


    removeSiteButton.disabled =
        !activeDomain || !isAllowed;
}


/* ================================================== */
/* Formatting                                         */
/* ================================================== */

function formatBytes(
    bytes?: number
): string {

    if (
        typeof bytes !== "number"
    ) {

        return "N/A";
    }


    if (bytes < 1024) {

        return `${bytes} B`;
    }


    if (
        bytes <
        1024 * 1024
    ) {

        return `${(
            bytes / 1024
        ).toFixed(1)} KB`;
    }


    return `${(
        bytes /
        (1024 * 1024)
    ).toFixed(1)} MB`;
}

function getMemoryDifference(
    current?: number,
    baseline?: number
): number | null {

    if (
        typeof current !== "number" ||
        typeof baseline !== "number"
    ) {

        return null;
    }


    return current - baseline;
}

function formatMilliseconds(
    milliseconds?: number
): string {

    if (
        typeof milliseconds !== "number"
    ) {

        return "N/A";
    }


    return `${milliseconds.toFixed(2)} ms`;
}

/* ================================================== */
/* Load Settings                                      */
/* ================================================== */

async function loadSettings(): Promise<void> {

    try {

        const response =
            await chrome.runtime.sendMessage({

                type:
                    "LITEBLOCK_GET_SETTINGS"
            });


        if (!response?.success) {

            throw new Error(
                "Unable to load settings."
            );
        }


        const settings:
            CategorySettings =
            response.settings;


        protectionToggle.checked =
            settings.protection;

        adsToggle.checked =
            settings.ads;


        trackersToggle.checked =
            settings.trackers;


        videoAdsToggle.checked =
            settings.videoAds;
        updateCategoryToggleState(
            settings.protection
        );

    } catch (error) {

        console.error(
            "LiteBlock settings error:",
            error
        );


        showMessage(
            "Failed to load settings"
        );
    }
}


/* ================================================== */
/* Load Installed Rule Count                          */
/* ================================================== */

async function loadRuleCount(): Promise<void> {

    try {

        const response =
            await chrome.runtime.sendMessage({

                type:
                    "LITEBLOCK_GET_RULES"
            });


        if (!response?.success) {

            throw new Error(
                "Unable to load rules."
            );
        }


        const rules =
            response.rules as
            chrome.declarativeNetRequest.Rule[];


        ruleCount.textContent =
            String(
                rules.length
            );


    } catch (error) {

        console.error(
            "LiteBlock rule count error:",
            error
        );


        ruleCount.textContent =
            "?";


        showMessage(
            "Failed to load rule count"
        );
    }
}


/* ================================================== */
/* Load Blocking Statistics                           */
/* ================================================== */

async function loadStatistics(): Promise<void> {

    try {

        const response =
            await chrome.runtime.sendMessage({

                type:
                    "LITEBLOCK_GET_DIAGNOSTICS"
            });


        if (!response?.success) {

            throw new Error(
                response?.error ||
                "Unable to load diagnostics."
            );
        }


        const diagnostics:
            DiagnosticsResponse =
            response.diagnostics;


        const categories =
            diagnostics.categories;


        adsBlocked.textContent =
            String(
                categories.ads
            );


        trackersBlocked.textContent =
            String(
                categories.trackers
            );


        videoAdsBlocked.textContent =
            String(
                categories.videoAds
            );


        totalBlocked.textContent =
            String(
                categories.total
            );


    } catch (error) {

        console.error(
            "LiteBlock statistics error:",
            error
        );


        adsBlocked.textContent =
            "0";


        trackersBlocked.textContent =
            "0";


        videoAdsBlocked.textContent =
            "0";


        totalBlocked.textContent =
            "0";
    }
}


/* ================================================== */
/* Load Performance                                   */
/* ================================================== */

async function loadPerformance(): Promise<void> {

    try {

        const response =
            await chrome.runtime.sendMessage({

                type:
                    "LITEBLOCK_GET_PERFORMANCE"
            });


        if (!response?.success) {

            throw new Error(
                response?.error ||
                "Unable to load performance data."
            );
        }


        const snapshot:
            BenchmarkSnapshot =
            response.snapshot;


        performanceRules.textContent =
            String(
                snapshot.ruleCount
            );


        memoryUsed.textContent =
            formatBytes(
                snapshot.memoryUsed
            );


    } catch (error) {

        console.error(
            "LiteBlock performance error:",
            error
        );


        performanceRules.textContent =
            "?";


        memoryUsed.textContent =
            "N/A";
    }
}


/* ================================================== */
/* Load Current Site                                  */
/* ================================================== */

async function loadCurrentSite(): Promise<void> {

    try {

        const tabs =
            await chrome.tabs.query({

                active: true,

                currentWindow: true
            });


        const tab =
            tabs[0];


        if (!tab?.url) {

            throw new Error(
                "Unable to determine current site."
            );
        }


        const url =
            new URL(
                tab.url
            );


        if (
            url.protocol !== "http:" &&
            url.protocol !== "https:"
        ) {

            currentSite.textContent =
                "This page cannot be allowlisted.";


            activeDomain = "";


            allowSiteButton.disabled =
                true;


            removeSiteButton.disabled =
                true;


            return;
        }


        activeDomain =
            url.hostname
                .toLowerCase()
                .replace(
                    /^www\./,
                    ""
                );


        currentSite.textContent =
            activeDomain;


        const response =
            await chrome.runtime.sendMessage({

                type:
                    "LITEBLOCK_GET_ALLOWLIST"
            });


        if (!response?.success) {

            throw new Error(
                response?.error ||
                "Unable to load allowlist."
            );
        }


        const domains:
            string[] =
            response.domains;


        const isAllowed =
            domains.includes(
                activeDomain
            );


        updateAllowlistButtons(
            isAllowed
        );


    } catch (error) {

        console.error(
            "LiteBlock current-site error:",
            error
        );


        currentSite.textContent =
            "Unable to detect current site.";


        activeDomain = "";


        allowSiteButton.disabled =
            true;


        removeSiteButton.disabled =
            true;
    }
}

async function loadAllowlist(): Promise<void> {

    try {

        const response =
            await chrome.runtime.sendMessage({
                type:
                    "LITEBLOCK_GET_ALLOWLIST"
            });

        if (!response?.success) {

            throw new Error(
                response?.error ||
                "Unable to load allowlist."
            );
        }

        const domains =
            Array.isArray(response.domains)
                ? response.domains
                : [];

        cachedAllowlistDomains =
            domains;

        renderAllowlist();

    } catch (error) {

        console.error(
            "LiteBlock allowlist list error:",
            error
        );

        cachedAllowlistDomains =
            [];

        allowlistDomains.innerHTML = `
            <p class="benchmark-empty">
                Failed to load allowed sites.
            </p>
        `;

        allowlistToggleButton.hidden =
            true;
    }
}

function renderAllowlist(): void {

    const domains =
        allowlistExpanded
            ? cachedAllowlistDomains
            : cachedAllowlistDomains.slice(
                0,
                3
            );


    if (domains.length === 0) {

        allowlistDomains.innerHTML = `
            <p class="benchmark-empty">
                No allowed sites yet.
            </p>
        `;

        allowlistToggleButton.hidden =
            true;

        return;
    }


    allowlistDomains.innerHTML =
        domains
            .map(
                domain => `
                    <div class="allowlist-domain">
                        ${domain}
                    </div>
                `
            )
            .join("");


    const hasMore =
        cachedAllowlistDomains.length > 3;


    allowlistToggleButton.hidden =
        !hasMore;


    if (hasMore) {

        allowlistToggleButton.textContent =
            allowlistExpanded
                ? "Show less"
                : "See all";
    }
}

/* ================================================== */
/* Change Category                                    */
/* ================================================== */

async function setCategory(
    category: Category,
    enabled: boolean
): Promise<void> {

    try {

        const response =
            await chrome.runtime.sendMessage({

                type:
                    "LITEBLOCK_SET_CATEGORY",

                category,

                enabled
            });


        if (!response?.success) {

            throw new Error(
                response?.error ||
                "Category update failed."
            );
        }


        showMessage(
            `${category} ${enabled
                ? "enabled"
                : "disabled"
            }`
        );


        await loadRuleCount();

        await loadStatistics();

        await loadPerformance();


    } catch (error) {

        console.error(
            "LiteBlock category update error:",
            error
        );


        showMessage(
            "Failed to update category"
        );


        await loadSettings();
    }
}

// --------------------------------------------------
// Rule Packs
// --------------------------------------------------

async function loadRulePacks(): Promise<void> {

    try {

        const response =
            await chrome.runtime.sendMessage({
                type:
                    "LITEBLOCK_GET_PACK_STATES"
            });

        if (!response?.success) {

            throw new Error(
                response?.error ||
                "Unable to load rule packs."
            );
        }

        const packs =
            response.packs;

        if (
            !Array.isArray(packs) ||
            packs.length === 0
        ) {

            rulePacks.innerHTML = `
                <p class="benchmark-empty">
                    No rule packs available.
                </p>
            `;

            return;
        }

        rulePacks.innerHTML =
            packs
                .map(
                    (
                        pack: {
                            id: string;
                            name: string;
                            version: string;
                            category: string;
                            ruleCount: number;
                            updatedAt: string;
                            enabled: boolean;
                        }
                    ) => {

                        return `
                            <div class="rule-pack-item">

                                <div class="rule-pack-content">

                                    <div class="rule-pack-title">
                                        ${pack.name}
                                    </div>

                                    <div class="rule-pack-meta">
                                        v${pack.version}
                                        ·
                                        ${pack.ruleCount} rules
                                        ·
                                        ${pack.category}
                                    </div>

                                </div>

                                <label class="switch">

                                    <input
                                        type="checkbox"
                                        class="pack-toggle"
                                        data-pack-id="${pack.id}"
                                        ${pack.enabled ? "checked" : ""}
                                    >

                                    <span class="slider"></span>

                                </label>

                            </div>
                        `;
                    }
                )
                .join("");

        const toggles =
            rulePacks.querySelectorAll(
                ".pack-toggle"
            );

        toggles.forEach(
            (toggle) => {

                toggle.addEventListener(
                    "change",
                    () => {

                        const input =
                            toggle as HTMLInputElement;

                        const packId =
                            input.dataset.packId;

                        if (!packId) {
                            return;
                        }

                        void setPack(
                            packId,
                            input.checked
                        );
                    }
                );
            }
        );

    } catch (error) {

        console.error(
            "LiteBlock rule packs error:",
            error
        );

        rulePacks.innerHTML = `
            <p class="benchmark-empty">
                Failed to load rule packs.
            </p>
        `;
    }
}

async function setPack(
    packId: string,
    enabled: boolean
): Promise<void> {

    try {

        const response =
            await chrome.runtime.sendMessage({
                type:
                    "LITEBLOCK_SET_PACK",
                packId,
                enabled
            });

        if (!response?.success) {

            throw new Error(
                response?.error ||
                "Rule pack update failed."
            );
        }

        showMessage(
            `Rule pack ${enabled ? "enabled" : "disabled"}`
        );

        await loadRuleCount();

        await loadPerformance();

        await loadRulePacks();

    } catch (error) {

        console.error(
            "LiteBlock rule pack update error:",
            error
        );

        showMessage(
            "Failed to update rule pack"
        );

        await loadRulePacks();
    }
}

/* ================================================== */
/* Allow Current Site                                 */
/* ================================================== */

async function allowCurrentSite(): Promise<void> {

    if (!activeDomain) {

        return;
    }


    try {

        const response =
            await chrome.runtime.sendMessage({

                type:
                    "LITEBLOCK_ADD_ALLOWED_DOMAIN",

                domain:
                    activeDomain
            });


        if (!response?.success) {

            throw new Error(
                response?.error ||
                "Unable to allow this site."
            );
        }


        showMessage(
            `${activeDomain} allowlisted`
        );


        updateAllowlistButtons(
            true
        );


        await loadRuleCount();

        await loadAllowlist();


    } catch (error) {

        console.error(
            "LiteBlock allowlist add error:",
            error
        );


        showMessage(
            "Failed to allow this site"
        );
    }
}


/* ================================================== */
/* Remove Current Site                                */
/* ================================================== */

async function removeCurrentSite(): Promise<void> {

    if (!activeDomain) {

        return;
    }


    try {

        const response =
            await chrome.runtime.sendMessage({

                type:
                    "LITEBLOCK_REMOVE_ALLOWED_DOMAIN",

                domain:
                    activeDomain
            });


        if (!response?.success) {

            throw new Error(
                response?.error ||
                "Unable to remove this site."
            );
        }


        showMessage(
            `${activeDomain} removed`
        );


        updateAllowlistButtons(
            false
        );


        await loadRuleCount();

        await loadAllowlist();


    } catch (error) {

        console.error(
            "LiteBlock allowlist remove error:",
            error
        );


        showMessage(
            "Failed to remove site"
        );
    }
}
async function setBenchmarkConfiguration(
    configuration: {
        protection: boolean;
        ads: boolean;
        trackers: boolean;
        videoAds: boolean;
    }
): Promise<void> {

    const settings = [
        {
            category: "protection" as Category,
            enabled: configuration.protection
        },
        {
            category: "ads" as Category,
            enabled: configuration.ads
        },
        {
            category: "trackers" as Category,
            enabled: configuration.trackers
        },
        {
            category: "videoAds" as Category,
            enabled: configuration.videoAds
        }
    ];


    for (const setting of settings) {

        const response =
            await chrome.runtime.sendMessage({

                type:
                    "LITEBLOCK_SET_CATEGORY",

                category:
                    setting.category,

                enabled:
                    setting.enabled
            });


        if (!response?.success) {

            throw new Error(
                response?.error ||
                `Unable to configure ${setting.category}.`
            );
        }
    }


    /*
     * Give DNR a moment to finish applying
     * the updated dynamic rules before the
     * benchmark snapshot is recorded.
     */
    await new Promise(
        (resolve) => setTimeout(resolve, 100)
    );
}

/* ================================================== */
/* Run Benchmark                                      */
/* ================================================== */
async function runNamedBenchmark(
    name: string
): Promise<void> {

    try {

        baselineBenchmarkButton.disabled =
            true;

        fullBenchmarkButton.disabled =
            true;

        reducedBenchmarkButton.disabled =
            true;

        compareBenchmarkButton.disabled =
            true;


        const response =
            await chrome.runtime.sendMessage({

                type:
                    "LITEBLOCK_RECORD_BENCHMARK",

                name
            });


        if (!response?.success) {

            throw new Error(
                response?.error ||
                "Benchmark failed."
            );
        }


        const result:
            BenchmarkResult =
            response.result;


        console.log(
            "LiteBlock benchmark result:",
            result
        );


        await loadPerformance();

        await loadBenchmarkHistory();


        showMessage(
            `${name} recorded`
        );


    } catch (error) {

        console.error(
            "LiteBlock benchmark error:",
            error
        );


        showMessage(
            "Benchmark failed"
        );


    } finally {

        baselineBenchmarkButton.disabled =
            false;

        fullBenchmarkButton.disabled =
            false;

        reducedBenchmarkButton.disabled =
            false;

        compareBenchmarkButton.disabled =
            false;
    }
}

/* ================================================== */
/* Load Benchmark History                             */
/* ================================================== */

async function loadBenchmarkHistory(): Promise<void> {

    try {

        const response =
            await chrome.runtime.sendMessage({

                type:
                    "LITEBLOCK_GET_BENCHMARKS"
            });


        if (!response?.success) {

            throw new Error(
                response?.error ||
                "Unable to load benchmarks."
            );
        }


        const results:
            BenchmarkResult[] =
            response.results;


        if (
            !Array.isArray(results) ||
            results.length === 0
        ) {

            benchmarkResults.innerHTML = `
                <p class="benchmark-empty">
                    No benchmark results yet.
                </p>
            `;

            return;
        }


        benchmarkResults.innerHTML =
            results
                .slice()
                .reverse()
                .map(
                    (
                        result:
                            BenchmarkResult
                    ) => {

                        return `
                            <div class="benchmark-item">

                                <div class="benchmark-name">
                                    ${result.name}
                                </div>

                                <div class="benchmark-meta">

    ${result.snapshot.ruleCount}
    rules
    ·
    ${formatBytes(
                            result.snapshot.memoryUsed
                        )}
    ·
    ${formatMilliseconds(
                            result.snapshot.ruleQueryTimeMs
                        )
                            }

</div>

                            </div>
                        `;
                    }
                )
                .join("");


    } catch (error) {

        console.error(
            "LiteBlock benchmark history error:",
            error
        );
    }
}


async function compareBenchmarks(): Promise<void> {

    try {

        const response =
            await chrome.runtime.sendMessage({

                type:
                    "LITEBLOCK_GET_BENCHMARKS"
            });


        if (!response?.success) {

            throw new Error(
                response?.error ||
                "Unable to load benchmark results."
            );
        }


        const results:
            BenchmarkResult[] =
            response.results;


        const baseline =
            results.find(
                (
                    result:
                        BenchmarkResult
                ) =>
                    result.name ===
                    "Baseline"
            );


        const full =
            results.find(
                (
                    result:
                        BenchmarkResult
                ) =>
                    result.name ===
                    "Full Protection"
            );


        const reduced =
            results.find(
                (
                    result:
                        BenchmarkResult
                ) =>
                    result.name ===
                    "Reduced Protection"
            );


        if (
            !baseline ||
            !full ||
            !reduced
        ) {

            benchmarkReport.innerHTML = `
                <p class="benchmark-empty">
                    Run Baseline, Full Protection,
                    and Reduced Protection first.
                </p>
            `;

            return;
        }


        const fullRuleDifference =
            full.snapshot.ruleCount -
            baseline.snapshot.ruleCount;


        const reducedRuleDifference =
            reduced.snapshot.ruleCount -
            baseline.snapshot.ruleCount;


        const fullMemoryDifference =
            getMemoryDifference(
                full.snapshot.memoryUsed,
                baseline.snapshot.memoryUsed
            );


        const reducedMemoryDifference =
            getMemoryDifference(
                reduced.snapshot.memoryUsed,
                baseline.snapshot.memoryUsed
            );


        benchmarkReport.innerHTML = `

            <div class="report-block">

                <div class="report-title">
                    Baseline
                </div>

                <div class="report-value">
                    ${baseline.snapshot.ruleCount}
                    rules
                </div>

                <div class="report-meta">
                    ${formatBytes(
            baseline.snapshot.memoryUsed
        )}
                </div>

            </div>


            <div class="report-block">

                <div class="report-title">
                    Full Protection
                </div>

                <div class="report-value">
                    ${full.snapshot.ruleCount}
                    rules
                </div>

                <div class="report-meta">

                    Rule difference:
                    ${fullRuleDifference >= 0
                ? "+"
                : ""
            }${fullRuleDifference}

                </div>

                <div class="report-meta">

                    JS heap:
                    ${formatBytes(
                full.snapshot.memoryUsed
            )
            }

                </div>

                ${fullMemoryDifference !== null
                ? `
                            <div class="report-meta">
                                Memory difference:
                                ${fullMemoryDifference >= 0
                    ? "+"
                    : ""
                }${formatBytes(
                    fullMemoryDifference
                )
                }
                            </div>
                        `
                : ""
            }

            </div>


            <div class="report-block">

                <div class="report-title">
                    Reduced Protection
                </div>

                <div class="report-value">
                    ${reduced.snapshot.ruleCount}
                    rules
                </div>

                <div class="report-meta">

                    Rule difference:
                    ${reducedRuleDifference >= 0
                ? "+"
                : ""
            }${reducedRuleDifference}

                </div>

                <div class="report-meta">

                    JS heap:
                    ${formatBytes(
                reduced.snapshot.memoryUsed
            )
            }

                </div>

                ${reducedMemoryDifference !== null
                ? `
                            <div class="report-meta">
                                Memory difference:
                                ${reducedMemoryDifference >= 0
                    ? "+"
                    : ""
                }${formatBytes(
                    reducedMemoryDifference
                )
                }
                            </div>
                        `
                : ""
            }

            </div>


            <div class="report-block">

                <div class="report-title">
                    Internal Timing
                </div>

                <div class="report-meta">

                    Baseline query:
                    ${formatMilliseconds(
                baseline.snapshot
                    .ruleQueryTimeMs
            )
            }

                </div>

                <div class="report-meta">

                    Full Protection query:
                    ${formatMilliseconds(
                full.snapshot
                    .ruleQueryTimeMs
            )
            }

                </div>

                <div class="report-meta">

                    Reduced Protection query:
                    ${formatMilliseconds(
                reduced.snapshot
                    .ruleQueryTimeMs
            )
            }

                </div>

            </div>
        `;


    } catch (error) {

        console.error(
            "LiteBlock benchmark comparison error:",
            error
        );


        benchmarkReport.innerHTML = `

            <p class="benchmark-empty">
                Unable to generate benchmark report.
            </p>

        `;
    }
}

async function loadCoverage(): Promise<void> {


    try {

        const response =
            await chrome.runtime.sendMessage({
                type:
                    "LITEBLOCK_GET_COVERAGE"
            });

        /*
         * Support both:
         *
         * { coverage: {...} }
         *
         * and a direct CoverageSummary response.
         */
        const coverage:
            CoverageSummary =
            response?.coverage ?? response;

        if (
            !coverage ||
            !Array.isArray(
                coverage.categories
            )
        ) {

            throw new Error(
                "Invalid coverage response."
            );
        }

        ruleCoverage.innerHTML = `

            ${coverage.categories
                .map(
                    (
                        category
                    ) => {

                        const label =
                            category.category ===  "videoAds"
                                    ? "Video Ads"
                                    : category.category
                                        .charAt(0)
                                        .toUpperCase() +
                                    category.category.slice(1);

                        return `

                            <div class="rule-pack-item">

                                <div class="rule-pack-content">

                                    <div class="rule-pack-title">
                                        ${label}
                                    </div>

                                    <div class="rule-pack-meta">

                                        ${category.availableRuleCount}
                                        available
                                        ·
                                        ${category.activeRuleCount}
                                        active

                                    </div>

                                </div>

                            </div>

                        `;
                    }
                )
                .join("")}

            <div class="rule-pack-item">

                <div class="rule-pack-content">

                    <div class="rule-pack-title">
                        Active Rules
                    </div>

                    <div class="rule-pack-meta">
                        ${coverage.activeRules}
                        currently active
                    </div>

                </div>

            </div>
        `;

    } catch (error) {

        console.error(
            "LiteBlock coverage error:",
            error
        );

        ruleCoverage.innerHTML = `

            <p class="benchmark-empty">
                Failed to load rule coverage.
            </p>

        `;
    }
}

/* ================================================== */
/* Initialize Popup                                   */
/* ================================================== */
/* ================================================== */
/* Event Listeners                                    */
/* ================================================== */

allowlistToggleButton.addEventListener(
    "click",
    () => {

        allowlistExpanded =
            !allowlistExpanded;

        renderAllowlist();
    }
);

protectionToggle.addEventListener(
    "change",
    () => {

        const enabled =
            protectionToggle.checked;

        updateCategoryToggleState(
            enabled
        );

        void setCategory(
            "protection",
            enabled
        );
    }
);


adsToggle.addEventListener(
    "change",
    () => {

        void setCategory(
            "ads",
            adsToggle.checked
        );
    }
);


trackersToggle.addEventListener(
    "change",
    () => {

        void setCategory(
            "trackers",
            trackersToggle.checked
        );
    }
);


videoAdsToggle.addEventListener(
    "change",
    () => {

        void setCategory(
            "videoAds",
            videoAdsToggle.checked
        );
    }
);


allowSiteButton.addEventListener(
    "click",
    () => {

        void allowCurrentSite();
    }
);


removeSiteButton.addEventListener(
    "click",
    () => {

        void removeCurrentSite();
    }
);

baselineBenchmarkButton.addEventListener(
    "click",
    async () => {

        await setBenchmarkConfiguration({

            protection: false,

            ads: true,

            trackers: true,

            videoAds: true

        });


        await runNamedBenchmark(
            "Baseline"
        );
    }
);


fullBenchmarkButton.addEventListener(
    "click",
    async () => {

        await setBenchmarkConfiguration({

            protection: true,

            ads: true,

            trackers: true,

            videoAds: true

        });


        await runNamedBenchmark(
            "Full Protection"
        );
    }
);


reducedBenchmarkButton.addEventListener(
    "click",
    async () => {

        await setBenchmarkConfiguration({

            protection: true,

            ads: true,

            trackers: false,

            videoAds: false

        });


        await runNamedBenchmark(
            "Reduced Protection"
        );
    }
);

compareBenchmarkButton.addEventListener(
    "click",
    () => {

        void compareBenchmarks();
    }
);

clearBenchmarkButton.addEventListener(
    "click",
    async () => {

        try {

            const response =
                await chrome.runtime.sendMessage({

                    type:
                        "LITEBLOCK_CLEAR_BENCHMARKS"
                });


            if (!response?.success) {

                throw new Error(
                    response?.error ||
                    "Unable to clear benchmark history."
                );
            }


            await loadBenchmarkHistory();

            benchmarkReport.innerHTML = `
                <p class="benchmark-empty">
                    Benchmark history cleared.
                </p>
            `;


            showMessage(
                "Benchmark history cleared"
            );


        } catch (error) {

            console.error(
                "LiteBlock benchmark clear error:",
                error
            );

            showMessage(
                "Failed to clear benchmark history"
            );
        }
    }
);

async function initialize(): Promise<void> {

    await loadSettings();

    await loadRuleCount();

    await loadAllowlist();

    await loadStatistics();

    await loadCurrentSite();

    await loadPerformance();

    await loadRulePacks();

    await loadCoverage();

    await loadBenchmarkHistory();
}

void initialize();