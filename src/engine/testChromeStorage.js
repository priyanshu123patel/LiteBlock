const storage = new Map();
const chromeMock = {
    storage: {
        local: {
            async get(key) {
                return {
                    [key]: storage.get(key)
                };
            },
            async set(values) {
                for (const [key, value] of Object.entries(values)) {
                    storage.set(key, value);
                }
            },
            async remove(key) {
                storage.delete(key);
            }
        }
    }
};
// Test-only Chrome API replacement.
//
// We intentionally assign through globalThis here because
// the real Chrome API exists only inside the extension runtime.
globalThis.chrome =
    chromeMock;
export function clearTestStorage() {
    storage.clear();
}
