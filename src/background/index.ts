import { RuleManager } from "../engine/ruleManager";


// --------------------------------------------------
// LiteBlock Rule Manager
// --------------------------------------------------

const ruleManager = new RuleManager();


// --------------------------------------------------
// Service Worker Startup
// --------------------------------------------------

console.log(
    "LiteBlock background service worker started."
);


// --------------------------------------------------
// Install default enabled rules
// --------------------------------------------------

async function initializeLiteBlock(): Promise<void> {

    try {

        /*
         * Load persistent settings before
         * synchronizing DNR rules.
         */
        await ruleManager.initialize();


        /*
         * Apply the restored settings
         * to the DNR engine.
         */
        await ruleManager.syncCategorySettings();


        console.log(
            "LiteBlock installed successfully."
        );


        console.log(
            "LiteBlock category settings:",
            ruleManager.getCategorySettings()
        );


        console.log(
            "LiteBlock dynamic rules:",
            await ruleManager.getRules()
        );

    } catch (error) {

        console.error(
            "LiteBlock initialization failed:",
            error
        );
    }
}


// --------------------------------------------------
// Initialize
// --------------------------------------------------

initializeLiteBlock();


// --------------------------------------------------
// Runtime Messages
// --------------------------------------------------

chrome.runtime.onMessage.addListener(
    (message, _sender, sendResponse) => {

        if (
            message?.type ===
            "LITEBLOCK_SET_CATEGORY"
        ) {

            const category =
                message.category;

            const enabled =
                message.enabled;


            ruleManager
                .setCategoryEnabled(
                    category,
                    enabled
                )
                .then(() => {

                    sendResponse({
                        success: true,
                        settings:
                            ruleManager
                                .getCategorySettings()
                    });

                })
                .catch((error) => {

                    console.error(
                        "LiteBlock category update failed:",
                        error
                    );

                    sendResponse({
                        success: false,
                        error:
                            String(error)
                    });
                });


            // Keep the message channel open
            // for the asynchronous response.
            return true;
        }


        if (
            message?.type ===
            "LITEBLOCK_GET_SETTINGS"
        ) {

            sendResponse({

                success: true,

                settings:
                    ruleManager
                        .getCategorySettings()
            });

            return false;
        }


        if (
            message?.type ===
            "LITEBLOCK_GET_RULES"
        ) {

            ruleManager
                .getRules()
                .then((rules) => {

                    sendResponse({
                        success: true,
                        rules
                    });

                })
                .catch((error) => {

                    sendResponse({
                        success: false,
                        error:
                            String(error)
                    });
                });


            return true;
        }
        if (
    message.type ===
    "LITEBLOCK_GET_ALLOWLIST"
) {

    try {

        sendResponse({

            success: true,

            domains:
                ruleManager
                    .getAllowedDomains()
        });

    } catch (error) {

        console.error(
            "LiteBlock allowlist error:",
            error
        );

        sendResponse({

            success: false,

            error: String(error)
        });
    }

    return true;
}
if (
    message.type ===
    "LITEBLOCK_ADD_ALLOWED_DOMAIN"
) {

    ruleManager
        .addAllowedDomain(
            message.domain
        )
        .then(() => {

            sendResponse({
                success: true,
                domains:
                    ruleManager
                        .getAllowedDomains()
            });

        })
        .catch((error) => {

            console.error(
                "LiteBlock allowlist add error:",
                error
            );

            sendResponse({

                success: false,

                error: String(error)
            });
        });

    return true;
}
if (
    message.type ===
    "LITEBLOCK_REMOVE_ALLOWED_DOMAIN"
) {

    ruleManager
        .removeAllowedDomain(
            message.domain
        )
        .then(() => {

            sendResponse({
                success: true,
                domains:
                    ruleManager
                        .getAllowedDomains()
            });

        })
        .catch((error) => {

            console.error(
                "LiteBlock allowlist remove error:",
                error
            );

            sendResponse({

                success: false,

                error: String(error)
            });
        });

    return true;
}
    }
);