const storage = new Map<string, unknown>();


const chromeMock = {

    storage: {

        local: {

            async get(
                key: string
            ): Promise<Record<string, unknown>> {

                return {
                    [key]: storage.get(key)
                };
            },

            async set(
                values: Record<string, unknown>
            ): Promise<void> {

                for (
                    const [key, value]
                    of Object.entries(values)
                ) {

                    storage.set(
                        key,
                        value
                    );
                }
            },

            async remove(
                key: string
            ): Promise<void> {

                storage.delete(key);
            }
        }
    }
};


// Test-only Chrome API replacement.
//
// We intentionally assign through globalThis here because
// the real Chrome API exists only inside the extension runtime.
(globalThis as Record<string, unknown>).chrome =
    chromeMock;


export function clearTestStorage(): void {

    storage.clear();
}