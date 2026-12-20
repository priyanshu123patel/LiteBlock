const MAX_BENCHMARK_RESULTS = 20;
export class PerformanceMonitor {
    benchmarkResults = [];
    /**
     * Capture the current LiteBlock performance state.
     */
    async capture() {
        const snapshotStart = performance.now();
        const ruleQueryStart = performance.now();
        const rules = await chrome.declarativeNetRequest
            .getDynamicRules();
        const ruleQueryEnd = performance.now();
        const snapshot = {
            timestamp: Date.now(),
            ruleCount: rules.length,
            ruleQueryTimeMs: ruleQueryEnd -
                ruleQueryStart,
            snapshotTimeMs: 0
        };
        /*
         * performance.memory is optional.
         *
         * It is not guaranteed to exist in
         * every browser context.
         */
        const performanceWithMemory = performance;
        if (performanceWithMemory.memory) {
            snapshot.memoryUsed =
                performanceWithMemory
                    .memory
                    .usedJSHeapSize;
            snapshot.memoryTotal =
                performanceWithMemory
                    .memory
                    .totalJSHeapSize;
        }
        snapshot.snapshotTimeMs =
            performance.now() -
                snapshotStart;
        return snapshot;
    }
    /**
     * Store a named benchmark result.
     */
    async recordBenchmark(name) {
        const snapshot = await this.capture();
        const result = {
            name,
            snapshot
        };
        this.benchmarkResults.push(result);
        /*
         * Keep only the latest results.
         */
        if (this.benchmarkResults.length >
            MAX_BENCHMARK_RESULTS) {
            this.benchmarkResults.shift();
        }
        console.log("LiteBlock benchmark recorded:", result);
        return result;
    }
    /**
     * Return benchmark history.
     */
    getBenchmarkResults() {
        return [
            ...this.benchmarkResults
        ];
    }
    /**
     * Clear benchmark history.
     */
    clearBenchmarks() {
        this.benchmarkResults = [];
        console.log("LiteBlock benchmark history cleared.");
    }
    /**
 * Compare two benchmark results.
 */
    compareBenchmarks(baseline, comparison) {
        const result = {
            baseline,
            comparison,
            ruleCountDifference: comparison.snapshot.ruleCount -
                baseline.snapshot.ruleCount
        };
        if (typeof baseline.snapshot.memoryUsed === "number" &&
            typeof comparison.snapshot.memoryUsed === "number") {
            result.memoryUsedDifference =
                comparison.snapshot.memoryUsed -
                    baseline.snapshot.memoryUsed;
        }
        if (typeof baseline.snapshot.memoryTotal === "number" &&
            typeof comparison.snapshot.memoryTotal === "number") {
            result.memoryTotalDifference =
                comparison.snapshot.memoryTotal -
                    baseline.snapshot.memoryTotal;
        }
        return result;
    }
}
