import { RuleValidator } from "./ruleValidator";
const validator = new RuleValidator();
// --------------------------------------------------
// Valid rule
// --------------------------------------------------
const validRule = {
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
};
// --------------------------------------------------
// Run validation
// --------------------------------------------------
console.log("LiteBlock valid rule:", validator.validate(validRule));
console.log("LiteBlock invalid rule:", validator.validate(invalidRule));
