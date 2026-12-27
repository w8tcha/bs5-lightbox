import { default as LightboxOptions } from './interfaces/lightboxOptions';
declare class Lightbox {
    private settings;
    private labels;
    private icons;
    private el;
    private items;
    private index;
    private modalElement?;
    private carouselElement;
    private modal;
    /** While the lightbox fades in Bootstrap ignores that it is closed */
    private isOpening;
    private isClosedWhileOpening;
    private carousel;
    static allowedEmbedTypes: string[];
    static allowedMediaTypes: string[];
    static defaultSelector: string;
    /** The options of every lightbox of the page, e.g. the translated labels and the icons */
    static defaults: Partial<LightboxOptions>;
    constructor(el: HTMLElement | string, options?: Partial<LightboxOptions>);
    show(): void;
    hide(): void;
    private getItem;
    /**
     * Gets the item of an address of the option "gallery": it can start with the type ("youtubehttps://...") and have
     * the caption as parameter ("image.jpg?caption=...").
     */
    private getItemOfSource;
    private getGalleryItems;
    private isSame;
    private getMedia;
    private parse;
    private isWebAddress;
    /**
     * Gets the address of the player for a page of YouTube, Vimeo or Instagram. The host is checked: a picture with
     * one of the names somewhere in its address is a picture.
     */
    private getEmbedUrl;
    /**
     * Creates an element. Texts and addresses are only set as text and attributes, never as html: they can come from
     * a visitor.
     */
    private element;
    private button;
    private icon;
    private itemLabel;
    private create;
    private pickOptions;
    private createToolbar;
    private createFooter;
    private createCarousel;
    private slide;
    private find;
    /**
     * Shows the texts and actions of an item, and loads it and its neighbours (not the whole gallery at once).
     */
    private update;
    private updateLinks;
    private scrollToThumbnail;
    private load;
    private image;
    private isZoomed;
    /** An image can be zoomed if it is shown smaller than it is */
    private canZoom;
    private updateZoomButton;
    private toggleZoom;
    /**
     * Shows the image in its original size, the clicked point (or the center) stays in view.
     */
    private setZoom;
    private initEvents;
    private onKeydown;
    /**
     * A click on the image zooms it, one next to it closes the lightbox, a zoomed image is moved with the mouse.
     */
    private initPointer;
    static initialize(this: HTMLElement, e: Event): void;
}
export default Lightbox;
