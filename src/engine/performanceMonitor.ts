export interface PerformanceSnapshot {

    timestamp: number;

    memoryUsed?: number;

    memoryTotal?: number;

    ruleCount: number;

    /**
     * Time required to query installed rules.
     */
    ruleQueryTimeMs: number;

    /**
     * Time required to capture the snapshot.
     */
    snapshotTimeMs: number;
}


export interface BenchmarkResult {

    name: string;

    snapshot: PerformanceSnapshot;
}


export interface BenchmarkComparison {

    baseline: BenchmarkResult;

    comparison: BenchmarkResult;

    ruleCountDifference: number;

    memoryUsedDifference?: number;

    memoryTotalDifference?: number;
}
const MAX_BENCHMARK_RESULTS = 20;


export class PerformanceMonitor {

    private benchmarkResults:
        BenchmarkResult[] = [];


    /**
     * Capture the current LiteBlock performance state.
     */
    async capture(): Promise<PerformanceSnapshot> {

    const snapshotStart =
        performance.now();


    const ruleQueryStart =
        performance.now();


    const rules =
        await chrome.declarativeNetRequest
            .getDynamicRules();


    const ruleQueryEnd =
        performance.now();


    const snapshot:
        PerformanceSnapshot = {

        timestamp:
            Date.now(),

        ruleCount:
            rules.length,

        ruleQueryTimeMs:
            ruleQueryEnd -
            ruleQueryStart,

        snapshotTimeMs:
            0
    };


    /*
     * performance.memory is optional.
     *
     * It is not guaranteed to exist in
     * every browser context.
     */
    const performanceWithMemory =
        performance as Performance & {

            memory?: {

                usedJSHeapSize:
                    number;

                totalJSHeapSize:
                    number;
            };
        };


    if (
        performanceWithMemory.memory
    ) {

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
    async recordBenchmark(
        name: string
    ): Promise<BenchmarkResult> {

        const snapshot =
            await this.capture();


        const result:
            BenchmarkResult = {

            name,

            snapshot
        };


        this.benchmarkResults.push(
            result
        );


        /*
         * Keep only the latest results.
         */
        if (
            this.benchmarkResults.length >
            MAX_BENCHMARK_RESULTS
        ) {

            this.benchmarkResults.shift();
        }


        console.log(
            "LiteBlock benchmark recorded:",
            result
        );


        return result;
    }


    /**
     * Return benchmark history.
     */
    getBenchmarkResults():
        BenchmarkResult[] {

        return [
            ...this.benchmarkResults
        ];
    }


    /**
     * Clear benchmark history.
     */
    clearBenchmarks(): void {

        this.benchmarkResults = [];

        console.log(
            "LiteBlock benchmark history cleared."
        );
    }

    /**
 * Compare two benchmark results.
 */
compareBenchmarks(
    baseline: BenchmarkResult,
    comparison: BenchmarkResult
): BenchmarkComparison {

    const result: BenchmarkComparison = {

        baseline,

        comparison,

        ruleCountDifference:
            comparison.snapshot.ruleCount -
            baseline.snapshot.ruleCount
    };


    if (
        typeof baseline.snapshot.memoryUsed === "number" &&
        typeof comparison.snapshot.memoryUsed === "number"
    ) {

        result.memoryUsedDifference =
            comparison.snapshot.memoryUsed -
            baseline.snapshot.memoryUsed;
    }


    if (
        typeof baseline.snapshot.memoryTotal === "number" &&
        typeof comparison.snapshot.memoryTotal === "number"
    ) {

        result.memoryTotalDifference =
            comparison.snapshot.memoryTotal -
            baseline.snapshot.memoryTotal;
    }


    return result;
}
}