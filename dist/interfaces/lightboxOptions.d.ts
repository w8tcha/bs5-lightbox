/** The texts of the lightbox (labels of the buttons and messages) */
export interface LightboxLabels {
    /** The name of the dialog for screen readers */
    title: string;
    close: string;
    previous: string;
    next: string;
    zoom: string;
    /** The link that opens the original image in a new tab */
    original: string;
    download: string;
    /** The position in the gallery: {0} is the number of the item, {1} the number of items */
    item: string;
    /** The message if an image could not be loaded */
    error: string;
}
/** The icons of the lightbox as html, e.g. of an icon font. They are added to the page as they are. */
export interface LightboxIcons {
    close: string;
    previous: string;
    next: string;
    zoom: string;
    original: string;
    download: string;
    error: string;
}
export default interface LightboxOptions {
    interval?: number | false;
    target?: string;
    gallery?: string | string[];
    size?: "sm" | "lg" | "xl" | "fullscreen" | string;
    constrain?: boolean;
    thumbnails?: boolean;
    labels?: Partial<LightboxLabels>;
    icons?: Partial<LightboxIcons>;
    [key: string]: any;
}
