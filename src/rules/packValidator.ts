import type { RulePack } from "./packs/packTypes";

import { RuleValidator } from "../engine/ruleValidator";


export interface PackValidationResult {

    valid: boolean;

    errors: string[];
}


export class PackValidator {

    private ruleValidator:
        RuleValidator;


    constructor() {

        this.ruleValidator =
            new RuleValidator();
    }


    /**
     * Validate a complete rule pack.
     */
    validate(
        pack: RulePack
    ): PackValidationResult {

        const errors: string[] = [];


        // --------------------------------------------------
        // Pack ID
        // --------------------------------------------------

        if (
            typeof pack.id !== "string" ||
            pack.id.trim().length === 0
        ) {

            errors.push(
                "Pack ID cannot be empty."
            );
        }


        // --------------------------------------------------
        // Pack name
        // --------------------------------------------------

        if (
            typeof pack.name !== "string" ||
            pack.name.trim().length === 0
        ) {

            errors.push(
                "Pack name cannot be empty."
            );
        }


        // --------------------------------------------------
        // Version
        // --------------------------------------------------

        if (
            typeof pack.version !== "string" ||
            pack.version.trim().length === 0
        ) {

            errors.push(
                "Pack version cannot be empty."
            );
        }


        // --------------------------------------------------
        // Category
        // --------------------------------------------------

        const validCategories = [
            "ads",
            "trackers",
            "videoAds"
        ];


        if (
            !validCategories.includes(
                pack.category
            )
        ) {

            errors.push(
                "Pack category is invalid."
            );
        }


        // --------------------------------------------------
        // Rules
        // --------------------------------------------------

        if (
            !Array.isArray(pack.rules)
        ) {

            errors.push(
                "Pack rules must be an array."
            );

        } else {

            const ruleValidation =
                this.ruleValidator
                    .validateAll(
                        pack.rules
                    );


            errors.push(
                ...ruleValidation.errors
            );
        }


        // --------------------------------------------------
        // Updated timestamp
        // --------------------------------------------------

        if (
            typeof pack.updatedAt !== "string" ||
            pack.updatedAt.trim().length === 0
        ) {

            errors.push(
                "Pack updatedAt cannot be empty."
            );
        }


        return {

            valid:
                errors.length === 0,

            errors
        };
    }


    /**
     * Validate multiple packs.
     *
     * Also detects duplicate rule IDs across packs.
     */
    validateAll(
        packs: RulePack[]
    ): PackValidationResult {

        const errors: string[] = [];

        const packIds =
            new Set<string>();

        const ruleIds =
            new Map<
                number,
                string
            >();


        for (const pack of packs) {

            const result =
                this.validate(pack);


            errors.push(
                ...result.errors.map(
                    error =>
                        `${pack.id}: ${error}`
                )
            );


            // ---------------------------------------------
            // Duplicate pack IDs
            // ---------------------------------------------

            if (
                packIds.has(
                    pack.id
                )
            ) {

                errors.push(
                    `${pack.id}: duplicate pack ID.`
                );

            } else {

                packIds.add(
                    pack.id
                );
            }


            // ---------------------------------------------
            // Duplicate rule IDs across packs
            // ---------------------------------------------

            for (
                const rule of pack.rules
            ) {

                const existingPack =
                    ruleIds.get(
                        rule.id
                    );


                if (existingPack) {

                    errors.push(
                        `Rule ${rule.id}: duplicate ID in packs "${existingPack}" and "${pack.id}".`
                    );

                } else {

                    ruleIds.set(
                        rule.id,
                        pack.id
                    );
                }
            }
        }


        return {

            valid:
                errors.length === 0,

            errors
        };
    }
}