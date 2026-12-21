import { default as LightboxOptions } from './interfaces/lightboxOptions';
declare class Lightbox {
    private hash;
    private settings;
    private modalOptions;
    private carouselOptions;
    private el;
    private src;
    private sources;
    private type;
    private carouselElement;
    private modalElement;
    private modal;
    private carousel;
    static allowedEmbedTypes: string[];
    static allowedMediaTypes: string[];
    static defaultSelector: string;
    constructor(el: HTMLElement | string, options?: Partial<LightboxOptions>);
    show(): void;
    hide(): void;
    private setOptionsFromSettings;
    private getSrc;
    private getGalleryItems;
    /**
     * Encodes a text for the html of the lightbox: the caption and the address of an image can come from a link of a
     * visitor (e.g. the "caption" parameter of the address), they must never add html to the page.
     */
    private escapeHtml;
    private getYoutubeId;
    private getYoutubeLink;
    private getInstagramEmbed;
    private isEmbed;
    private createCarousel;
    private findGalleryItemIndex;
    private createModal;
    private randomHash;
    static initialize(this: HTMLElement, e: Event): void;
}
export default Lightbox;
