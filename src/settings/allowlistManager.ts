const STORAGE_KEY =
    "liteblock_allowlist";


export class AllowlistManager {

    private domains: string[] = [];


    /**
     * Load the saved allowlist from
     * chrome.storage.local.
     */
    async initialize(): Promise<void> {

        const result =
            await chrome.storage.local.get(
                STORAGE_KEY
            );


        const stored =
            result[STORAGE_KEY];


        if (Array.isArray(stored)) {

            this.domains =
                stored.filter(
                    (domain): domain is string =>
                        typeof domain === "string"
                );

        } else {

            this.domains = [];

            await this.save();
        }


        console.log(
            "LiteBlock: allowlist loaded",
            this.domains
        );
    }


    /**
     * Save allowlist to persistent storage.
     */
    private async save(): Promise<void> {

        await chrome.storage.local.set({

            [STORAGE_KEY]:
                this.domains
        });
    }


    /**
     * Return all allowed domains.
     */
    getDomains(): string[] {

        return [
            ...this.domains
        ];
    }


    /**
     * Check whether a domain is allowed.
     */
    isAllowed(
        domain: string
    ): boolean {

        const normalized =
            this.normalizeDomain(domain);

        return this.domains.includes(
            normalized
        );
    }


    /**
     * Add a domain to the allowlist.
     */
    async addDomain(
        domain: string
    ): Promise<void> {

        const normalized =
            this.normalizeDomain(domain);


        if (!normalized) {

            throw new Error(
                "Invalid domain."
            );
        }


        if (
            !this.domains.includes(
                normalized
            )
        ) {

            this.domains.push(
                normalized
            );


            await this.save();
        }


        console.log(
            "LiteBlock: domain allowed",
            normalized
        );
    }


    /**
     * Remove a domain from the allowlist.
     */
    async removeDomain(
        domain: string
    ): Promise<void> {

        const normalized =
            this.normalizeDomain(domain);


        this.domains =
            this.domains.filter(
                item =>
                    item !== normalized
            );


        await this.save();


        console.log(
            "LiteBlock: domain removed from allowlist",
            normalized
        );
    }


    /**
     * Normalize a domain entered by the user.
     *
     * Examples:
     * www.example.com → example.com
     * https://example.com → example.com
     */
    private normalizeDomain(
        domain: string
    ): string {

        let value =
            domain.trim().toLowerCase();


        try {

            if (
                value.startsWith(
                    "http://"
                ) ||
                value.startsWith(
                    "https://"
                )
            ) {

                value =
                    new URL(value).hostname;
            }

        } catch {

            return "";
        }


        value =
            value.replace(
                /^www\./,
                ""
            );


        value =
            value.replace(
                /\.+$/,
                ""
            );


        /*
         * Reject values that aren't
         * reasonable domain names.
         */
        if (
            !value ||
            value.includes(" ") ||
            value.includes("/") ||
            value.includes(":")
        ) {

            return "";
        }


        return value;
    }
}