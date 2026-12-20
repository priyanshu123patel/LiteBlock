import {
    PackValidator
} from "./packValidator";

import type {
    RulePack
} from "./packs/packTypes";


const validator =
    new PackValidator();


const validPack: RulePack = {

    id:
        "test-pack",

    name:
        "Test Pack",

    version:
        "1.0.0",

    category:
        "ads",

    rules: [

        {
            id: 99901,

            priority: 1,

            type: "block",

            urlFilter:
                "test-pack-rule",

            resourceTypes: [
                "script"
            ]
        }

    ],

    updatedAt:
        "2026-09-03"
};


const duplicatePack: RulePack = {

    ...validPack,

    id:
        "test-pack-2",

    rules: [

        {
            ...validPack.rules[0]
        }

    ]
};


const result =
    validator.validateAll([
        validPack,
        duplicatePack
    ]);


console.log(
    "LiteBlock duplicate-pack test:",
    result
);