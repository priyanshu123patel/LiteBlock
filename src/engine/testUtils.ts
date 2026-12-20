export function assert(
    condition: boolean,
    message: string
): void {

    if (!condition) {
        throw new Error(
            `Assertion failed: ${message}`
        );
    }
}

export function assertEqual<T>(
    actual: T,
    expected: T,
    message: string
): void {

    if (actual !== expected) {
        throw new Error(
            `Assertion failed: ${message}. ` +
            `Expected: ${String(expected)}, ` +
            `Actual: ${String(actual)}`
        );
    }
}