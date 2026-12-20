export function assert(condition, message) {
    if (!condition) {
        throw new Error(`Assertion failed: ${message}`);
    }
}
export function assertEqual(actual, expected, message) {
    if (actual !== expected) {
        throw new Error(`Assertion failed: ${message}. ` +
            `Expected: ${String(expected)}, ` +
            `Actual: ${String(actual)}`);
    }
}
