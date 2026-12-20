/**
 * LiteBlock category configuration.
 */
export interface CategorySettings {

    /**
     * Master protection switch.
     */
    protection: boolean;

    /**
     * Advertisement blocking.
     */
    ads: boolean;

    /**
     * Tracker blocking.
     */
    trackers: boolean;

    /**
     * Video advertisement blocking.
     */
    videoAds: boolean;
}


/**
 * Default LiteBlock configuration.
 *
 * Everything is enabled by default.
 */
export const defaultCategorySettings: CategorySettings = {

    protection: true,

    ads: true,

    trackers: true,

    videoAds: true
};