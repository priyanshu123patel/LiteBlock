import type { RulePack } from "./packs/packTypes";

import {
    coreAdPack
} from "./packs/coreAdPack";

import {
    coreTrackerPack
} from "./packs/coreTrackerPack";

import {
    PackValidator
} from "./packValidator";

import {
    PackRegistry
} from "./packs/packRegistry";

export class PackDatabase {

    private validator:
        PackValidator;

    private registry:
        PackRegistry;

    constructor() {

        this.validator =
            new PackValidator();

        this.registry =
            new PackRegistry();
    }

    /**
     * Return every registered rule pack.
     */
    getAllPacks(): RulePack[] {

        return this.registry
            .getAllPacks();
    }


    /**
     * Find a pack by ID.
     */
    getPackById(
        id: string
    ): RulePack | undefined {

        return this.registry
            .getPackById(id);
    }


    /**
     * Get total number of rules
     * across all production packs.
     */
    getRuleCount(): number {

        return this
            .getAllPacks()
            .reduce(
                (
                    total,
                    pack
                ) =>
                    total +
                    pack.rules.length,
                0
            );
    }

    /**
 * Validate every registered pack.
 */
    validatePacks(): void {

        const packs =
            this.getAllPacks();


        const result =
            this.validator
                .validateAll(
                    packs
                );


        if (!result.valid) {

            throw new Error(
                result.errors.join("; ")
            );
        }


        console.log(
            "LiteBlock: all rule packs validated successfully."
        );
    }

    private readonly enabledPacksKey =
        "liteblock_enabled_rule_packs";

    private enabledPackIds: Set<string> =
        new Set();

    async initialize(): Promise<void> {

        const stored =
            await chrome.storage.local.get(
                this.enabledPacksKey
            );

        const enabledIds =
            stored[this.enabledPacksKey];

        if (Array.isArray(enabledIds)) {

            this.enabledPackIds =
                new Set(enabledIds);

        } else {

            // By default, every installed pack is enabled.
            this.enabledPackIds =
                new Set(
                    this.getAllPacks().map(
                        (pack) => pack.id
                    )
                );

            await this.saveEnabledPacks();
        }
    }

    private async saveEnabledPacks(): Promise<void> {

        await chrome.storage.local.set({

            [this.enabledPacksKey]:
                Array.from(
                    this.enabledPackIds
                )

        });
    }

    isPackEnabled(
        packId: string
    ): boolean {

        return this.enabledPackIds.has(
            packId
        );
    }

    getEnabledPacks() {

        return this.getAllPacks()
            .filter((pack) =>
                this.enabledPackIds.has(
                    pack.id
                )
            );
    }

    async setPackEnabled(
        packId: string,
        enabled: boolean
    ): Promise<void> {

        const pack =
            this.getAllPacks().find(
                (item) =>
                    item.id === packId
            );

        if (!pack) {

            throw new Error(
                `Rule pack not found: ${packId}`
            );
        }

        if (enabled) {

            this.enabledPackIds.add(
                packId
            );

        } else {

            this.enabledPackIds.delete(
                packId
            );
        }

        await this.saveEnabledPacks();
    }
}