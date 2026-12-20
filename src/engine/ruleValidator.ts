import type { LiteBlockRule } from "./types";

export interface RuleValidationResult {

    valid: boolean;

    errors: string[];
}


export class RuleValidator {

    /**
     * Validate a single LiteBlock rule.
     */
    validate(
        rule: LiteBlockRule
    ): RuleValidationResult {

        const errors: string[] = [];


        // -------------------------------------------------
        // ID
        // -------------------------------------------------

        if (
            !Number.isInteger(rule.id) ||
            rule.id <= 0
        ) {

            errors.push(
                "Rule ID must be a positive integer."
            );
        }


        // -------------------------------------------------
        // Priority
        // -------------------------------------------------

        if (
            !Number.isInteger(rule.priority) ||
            rule.priority <= 0
        ) {

            errors.push(
                "Rule priority must be a positive integer."
            );
        }


        // -------------------------------------------------
        // Type
        // -------------------------------------------------

        if (
            rule.type !== "block" &&
            rule.type !== "allow"
        ) {

            errors.push(
                'Rule type must be either "block" or "allow".'
            );
        }


        // -------------------------------------------------
        // URL filter
        // -------------------------------------------------

        if (
            typeof rule.urlFilter !== "string" ||
            rule.urlFilter.trim().length === 0
        ) {

            errors.push(
                "Rule urlFilter cannot be empty."
            );
        }


        // -------------------------------------------------
        // Resource types
        // -------------------------------------------------

        if (
            !Array.isArray(rule.resourceTypes) ||
            rule.resourceTypes.length === 0
        ) {

            errors.push(
                "Rule must contain at least one resource type."
            );
        }


        return {

            valid: errors.length === 0,

            errors
        };
    }


    /**
     * Validate multiple LiteBlock rules.
     */
    validateAll(
        rules: LiteBlockRule[]
    ): RuleValidationResult {

        const errors: string[] = [];

        const ids = new Set<number>();


        for (const rule of rules) {

            const result =
                this.validate(rule);


            errors.push(
                ...result.errors.map(
                    error =>
                        `Rule ${rule.id}: ${error}`
                )
            );


            if (ids.has(rule.id)) {

                errors.push(
                    `Rule ${rule.id}: duplicate rule ID.`
                );

            } else {

                ids.add(rule.id);
            }
        }


        return {

            valid: errors.length === 0,

            errors
        };
    }
}