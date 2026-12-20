import { RuleValidator } from "./ruleValidator";
import type { LiteBlockRule } from "./types";


const validator =
    new RuleValidator();


// --------------------------------------------------
// Valid rule
// --------------------------------------------------

const validRule: LiteBlockRule = {

    id: 9999,

    priority: 1,

    type: "block",

    urlFilter: "example-test",

    resourceTypes: [
        "script"
    ]
};


// --------------------------------------------------
// Invalid rule
// --------------------------------------------------

const invalidRule = {

    id: 0,

    priority: 0,

    type: "invalid",

    urlFilter: "",

    resourceTypes: []

} as unknown as LiteBlockRule;


// --------------------------------------------------
// Run validation
// --------------------------------------------------

console.log(
    "LiteBlock valid rule:",
    validator.validate(validRule)
);


console.log(
    "LiteBlock invalid rule:",
    validator.validate(invalidRule)
);