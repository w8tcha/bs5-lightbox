/**
 * Lightbox for Bootstrap 5
 *
 * @file Shows images, videos and html in a modal with a carousel, a toolbar and the previews of the gallery.
 * @module bs5-lightbox
 */

import * as bootstrap from "bootstrap";
import LightboxOptions, {
  LightboxIcons,
  LightboxLabels,
} from "./interfaces/lightboxOptions";

interface LightboxItem {
  kind: "image" | "embed" | "html";
  /** The address, or the html of an item of the type html */
  src: string;
  caption: string;
  /** The file name, shown in the toolbar and used for the download */
  fileName: string;
  /** The address of the preview */
  thumbnail: string;
}

const svg = (path: string): string =>
  `<svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${path}</svg>`;

const defaultIcons: LightboxIcons = {
  close: svg('<path d="M6 6l12 12M18 6L6 18"/>'),
  previous: svg('<path d="M15 5l-7 7 7 7"/>'),
  next: svg('<path d="M9 5l7 7-7 7"/>'),
  zoom: svg(
    '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21M10.5 7.5v6M7.5 10.5h6"/>',
  ),
  original: svg(
    '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
  ),
  download: svg('<path d="M12 4v11M7 11l5 5 5-5M4 20h16"/>'),
  error: svg(
    '<circle cx="12" cy="12" r="9"/><path d="M12 7.5v5.5M12 16.5v.01"/>',
  ),
};

const defaultLabels: LightboxLabels = {
  title: "Image viewer",
  close: "Close",
  previous: "Previous",
  next: "Next",
  zoom: "Zoom",
  original: "Open original",
  download: "Download",
  item: "Image {0} of {1}",
  error: "The image could not be loaded.",
};

const imageExtension = /\.(png|jpe?g|jfif|gif|svg|webp|avif|bmp|ico)$/i;

class Lightbox {
  private settings: LightboxOptions;
  private labels: LightboxLabels;
  private icons: LightboxIcons;
  private el: HTMLElement;
  private items: LightboxItem[];
  private index: number;

  private modalElement?: HTMLElement;
  private carouselElement!: HTMLElement;
  private modal!: bootstrap.Modal;
  /** While the lightbox fades in Bootstrap ignores that it is closed */
  private isOpening = false;
  private isClosedWhileOpening = false;
  private carousel!: bootstrap.Carousel;

  static allowedEmbedTypes = ["embed", "youtube", "vimeo", "instagram", "url"];
  static allowedMediaTypes = [...Lightbox.allowedEmbedTypes, "image", "html"];
  static defaultSelector = '[data-toggle="lightbox"]';

  /** The options of every lightbox of the page, e.g. the translated labels and the icons */
  static defaults: Partial<LightboxOptions> = {};

  constructor(
    el: HTMLElement | string,
    options: Partial<LightboxOptions> = {},
  ) {
    this.settings = {
      ...bootstrap.Modal.Default,
      ...bootstrap.Carousel.Default,
      interval: false,
      target: Lightbox.defaultSelector,
      gallery: "",
      size: "fullscreen",
      constrain: true,
      thumbnails: true,
      ...Lightbox.defaults,
      ...options,
    };
    this.labels = {
      ...defaultLabels,
      ...Lightbox.defaults.labels,
      ...options.labels,
    };
    this.icons = {
      ...defaultIcons,
      ...Lightbox.defaults.icons,
      ...options.icons,
    };

    if (typeof el === "string") {
      this.settings.target = el;
      el = document.querySelector(el) as HTMLElement;
    }

    this.el = el;

    if (el.dataset.size) {
      this.settings.size = el.dataset.size;
    }

    const clicked = this.getItem(el);

    this.items = this.getGalleryItems(clicked);
    this.index = Math.max(
      this.items.findIndex((item) => this.isSame(item, clicked)),
      0,
    );
  }

  show(): void {
    if (!this.modalElement) {
      this.create();
      this.isOpening = true;
      this.isClosedWhileOpening = false;
    }

    document.body.appendChild(this.modalElement!);
    this.modal.show();

    // Bootstrap sets the focus after the lightbox has faded in, the keys pressed until then were lost
    if (this.isOpening && this.settings.focus) {
      this.modalElement!.focus();
    }
  }

  hide(): void {
    if (this.isOpening) {
      this.isClosedWhileOpening = true;
    } else if (this.modalElement) {
      this.modal.hide();
    }
  }

  // ---- the items

  private getItem(el: HTMLElement): LightboxItem {
    const type = el.dataset.type || "";
    const src =
      el.dataset.src ||
      el.dataset.remote ||
      (el as HTMLAnchorElement).href ||
      "https://placehold.co/1600x900";
    // a tooltip of Bootstrap moves the title to its own attribute
    const title =
      el.title || el.dataset.bsOriginalTitle || el.dataset.title || "";
    const caption = el.dataset.caption || el.dataset.footer || "";
    const preview =
      el instanceof HTMLImageElement ? el : el.querySelector("img");
    const isFileName = imageExtension.test(title);

    return {
      ...this.getMedia(type, src),
      caption: caption || (isFileName ? "" : title),
      fileName: isFileName ? title : "",
      thumbnail: preview ? preview.currentSrc || preview.src : "",
    };
  }

  /**
   * Gets the item of an address of the option "gallery": it can start with the type ("youtubehttps://...") and have
   * the caption as parameter ("image.jpg?caption=...").
   */
  private getItemOfSource(source: string): LightboxItem {
    const type =
      Lightbox.allowedMediaTypes.find(
        (t) =>
          source.startsWith(t) &&
          (t === "html" || /^(https?:|\/|data:)/i.test(source.slice(t.length))),
      ) || "";
    let src = source.slice(type.length);
    let caption = "";

    if (type !== "html" && /[?&]caption=/.test(src)) {
      try {
        const url = new URL(src, document.baseURI);

        caption = url.searchParams.get("caption") || "";
        url.searchParams.delete("caption");
        src = url.toString();
      } catch {
        // no valid address: it is used as it is
      }
    }

    return {
      ...this.getMedia(type, src),
      caption,
      fileName: "",
      thumbnail: "",
    };
  }

  private getGalleryItems(clicked: LightboxItem): LightboxItem[] {
    const { gallery } = this.settings;
    let items: LightboxItem[] = [];

    if (Array.isArray(gallery)) {
      items = gallery.map((source) => this.getItemOfSource(source));
    } else {
      const name = gallery || this.el.dataset.gallery;

      if (name) {
        items = Array.from(
          document.querySelectorAll<HTMLElement>("[data-gallery]"),
        )
          .filter((el) => el.dataset.gallery === name)
          .map((el) => this.getItem(el));
      }
    }

    // the same image (e.g. in a post and its quote) is only shown once
    items = items.filter(
      (item, i) => items.findIndex((other) => this.isSame(item, other)) === i,
    );

    return items.length ? items : [clicked];
  }

  private isSame(a: LightboxItem, b: LightboxItem): boolean {
    return a.kind === b.kind && a.src === b.src;
  }

  private getMedia(
    type: string,
    src: string,
  ): Pick<LightboxItem, "kind" | "src"> {
    if (type === "html") return { kind: "html", src };

    const url = this.parse(src);

    if (!url) return { kind: "image", src };

    if (type !== "image") {
      const embedUrl = this.getEmbedUrl(url);

      if (embedUrl) return { kind: "embed", src: embedUrl };

      if ((type === "embed" || type === "url") && this.isWebAddress(url)) {
        return { kind: "embed", src: url.toString() };
      }
    }

    return { kind: "image", src: url.toString() };
  }

  private parse(src: string): URL | undefined {
    try {
      return new URL(src, document.baseURI);
    } catch {
      return undefined;
    }
  }

  private isWebAddress(url: URL): boolean {
    return url.protocol === "https:" || url.protocol === "http:";
  }

  /**
   * Gets the address of the player for a page of YouTube, Vimeo or Instagram. The host is checked: a picture with
   * one of the names somewhere in its address is a picture.
   */
  private getEmbedUrl(url: URL): string | undefined {
    if (!this.isWebAddress(url)) return undefined;

    const host = url.hostname.replace(/^(www|m)\./, "");
    const params = new URLSearchParams(url.search);
    params.delete("v");
    params.delete("caption");
    const query = params.toString() ? `?${params}` : "";

    if (host === "youtu.be" || /^youtube(-nocookie)?\.com$/.test(host)) {
      const id =
        host === "youtu.be"
          ? url.pathname.slice(1)
          : url.searchParams.get("v") ||
            /^\/(?:embed|shorts|live|v)\/([^/]+)/.exec(url.pathname)?.[1];

      return id && /^[\w-]{11}$/.test(id)
        ? `https://www.youtube.com/embed/${id}${query}`
        : undefined;
    }

    if (host === "vimeo.com" || host === "player.vimeo.com") {
      const id = /^\/(?:video\/)?(\d+)/.exec(url.pathname)?.[1];

      return id ? `https://player.vimeo.com/video/${id}${query}` : undefined;
    }

    if (host === "instagram.com") {
      const post = /^\/(?:p|reel|tv)\/[\w-]+/.exec(url.pathname)?.[0];

      return post ? `https://www.instagram.com${post}/embed` : undefined;
    }

    return undefined;
  }

  // ---- the elements

  /**
   * Creates an element. Texts and addresses are only set as text and attributes, never as html: they can come from
   * a visitor.
   */
  private element<K extends keyof HTMLElementTagNameMap>(
    tag: K,
    className: string,
    attributes: Record<string, string> = {},
  ): HTMLElementTagNameMap[K] {
    const el = document.createElement(tag);
    el.className = className;
    Object.entries(attributes).forEach(([name, value]) =>
      el.setAttribute(name, value),
    );
    return el;
  }

  private button<K extends "a" | "button">(
    tag: K,
    name: keyof LightboxIcons & keyof LightboxLabels,
    className = "",
  ): HTMLElementTagNameMap[K] {
    const button = this.element(
      tag,
      `lightbox-btn lightbox-${name} ${className}`.trim(),
      { title: this.labels[name], "aria-label": this.labels[name] },
    );

    if (tag === "button") button.setAttribute("type", "button");

    button.append(this.icon(name));
    return button;
  }

  private icon(name: keyof LightboxIcons): HTMLElement {
    const icon = this.element("span", "lightbox-icon", {
      "aria-hidden": "true",
    });
    icon.innerHTML = this.icons[name];
    return icon;
  }

  private itemLabel(index: number): string {
    return this.labels.item
      .replace("{0}", `${index + 1}`)
      .replace("{1}", `${this.items.length}`);
  }

  private create(): void {
    this.modalElement = this.element("div", "modal lightbox fade", {
      tabindex: "-1",
      "aria-label": this.labels.title,
    });

    const dialog = this.element(
      "div",
      `modal-dialog modal-dialog-centered modal-${this.settings.size}`,
    );
    const content = this.element("div", "modal-content lightbox-content");
    const stage = this.element("div", "lightbox-stage");

    stage.append(this.createCarousel());

    if (this.items.length > 1) {
      const previous = this.button("button", "previous", "lightbox-arrow");
      const next = this.button("button", "next", "lightbox-arrow");

      previous.addEventListener("click", () => this.carousel.prev());
      next.addEventListener("click", () => this.carousel.next());
      stage.append(previous, next);
    }

    content.append(this.createToolbar(), stage, this.createFooter());
    dialog.append(content);
    this.modalElement.append(dialog);

    this.initEvents();

    this.carousel = new bootstrap.Carousel(this.carouselElement, {
      ...this.pickOptions(bootstrap.Carousel.Default),
      ride: this.settings.interval ? "carousel" : false,
      // the keys are handled for the whole lightbox
      keyboard: false,
    } as bootstrap.Carousel.Options);

    this.modal = new bootstrap.Modal(this.modalElement, {
      ...this.pickOptions(bootstrap.Modal.Default),
      // the lightbox has its own background
      backdrop: false,
    } as bootstrap.Modal.Options);

    this.update(this.index);
  }

  private pickOptions(defaults: object): Record<string, unknown> {
    return Object.fromEntries(
      Object.keys(defaults).map((key) => [key, this.settings[key]]),
    );
  }

  private createToolbar(): HTMLElement {
    const toolbar = this.element("div", "lightbox-toolbar");
    const actions = this.element("div", "lightbox-actions");

    const zoom = this.button("button", "zoom");
    zoom.addEventListener("click", () => this.toggleZoom());

    const original = this.button("a", "original");
    original.target = "_blank";
    original.rel = "noopener noreferrer";

    const close = this.button("button", "close");
    close.addEventListener("click", () => this.hide());

    actions.append(zoom, original, this.button("a", "download"), close);
    toolbar.append(
      this.element("span", "lightbox-counter"),
      this.element("span", "lightbox-title"),
      actions,
    );

    return toolbar;
  }

  private createFooter(): HTMLElement {
    const footer = this.element("div", "lightbox-footer");

    footer.append(
      this.element("div", "lightbox-caption", { "aria-live": "polite" }),
    );

    if (this.items.length > 1 && this.settings.thumbnails) {
      const thumbnails = this.element("div", "lightbox-thumbnails");

      this.items.forEach((item, i) => {
        const button = this.element("button", "lightbox-thumbnail", {
          type: "button",
          "aria-label": [this.itemLabel(i), item.caption || item.fileName]
            .filter(Boolean)
            .join(": "),
        });

        if (item.thumbnail) {
          const image = this.element("img", "", { alt: "" });
          image.addEventListener("error", () => image.replaceWith(`${i + 1}`));
          image.src = item.thumbnail;
          button.append(image);
        } else {
          button.textContent = `${i + 1}`;
        }

        button.addEventListener("click", () => this.carousel.to(i));
        thumbnails.append(button);
      });

      footer.append(thumbnails);
    }

    return footer;
  }

  private createCarousel(): HTMLElement {
    const inner = this.element("div", "carousel-inner");

    this.items.forEach((item, i) => {
      const slide = this.element(
        "div",
        `carousel-item lightbox-slide${i === this.index ? " active" : ""}`,
        { "data-state": item.kind === "html" ? "loaded" : "waiting" },
      );

      if (item.kind === "html") {
        const html = this.element("div", "lightbox-html");
        html.innerHTML = item.src;
        slide.append(html);
      }

      inner.append(slide);
    });

    this.carouselElement = this.element(
      "div",
      `carousel slide lightbox-carousel${this.settings.constrain ? "" : " lightbox-stretch"}`,
    );
    this.carouselElement.append(inner);

    return this.carouselElement;
  }

  private slide(index = this.index): HTMLElement {
    return this.carouselElement.firstElementChild!.children[
      index
    ] as HTMLElement;
  }

  private find<T extends HTMLElement>(name: string): T {
    return this.modalElement!.querySelector<T>(`.lightbox-${name}`)!;
  }

  // ---- the shown item

  /**
   * Shows the texts and actions of an item, and loads it and its neighbours (not the whole gallery at once).
   */
  private update(index: number): void {
    const count = this.items.length;
    const item = this.items[index];

    this.setZoom(false);
    this.index = index;

    // a video is stopped, it is loaded again when it is shown again
    this.items.forEach((other, i) => {
      if (other.kind === "embed" && i !== index) {
        this.slide(i).replaceChildren();
        this.slide(i).dataset.state = "waiting";
      }
    });

    this.load(index);
    [index + 1, index - 1].forEach((i) => {
      const neighbour = (i + count) % count;

      if (this.items[neighbour].kind === "image") this.load(neighbour);
    });

    this.find("counter").textContent =
      count > 1 ? `${index + 1} / ${count}` : "";
    // the file name is the caption if there is no other
    this.find("title").textContent = item.caption ? item.fileName : "";
    this.find("caption").textContent = item.caption || item.fileName;

    this.updateLinks(item);

    this.modalElement!.querySelectorAll(".lightbox-thumbnail").forEach(
      (button, i) => {
        button.classList.toggle("active", i === index);

        if (i === index) {
          button.setAttribute("aria-current", "true");
        } else {
          button.removeAttribute("aria-current");
        }
      },
    );

    this.scrollToThumbnail();
    this.updateZoomButton();
  }

  private updateLinks(item: LightboxItem): void {
    const original = this.find<HTMLAnchorElement>("original");
    const download = this.find<HTMLAnchorElement>("download");
    const url = item.kind === "image" ? this.parse(item.src) : undefined;

    original.hidden = !url || !this.isWebAddress(url);
    // the browser only downloads files of the own site, others would be opened in place of the page
    download.hidden = original.hidden || url!.origin !== location.origin;
    download.download = item.fileName;

    [original, download].forEach((link) => {
      if (link.hidden) {
        link.removeAttribute("href");
      } else {
        link.href = item.src;
      }
    });
  }

  private scrollToThumbnail(): void {
    const button = this.modalElement?.querySelector<HTMLElement>(
      ".lightbox-thumbnail.active",
    );
    const list = button?.parentElement;

    if (!button || !list) return;

    const listBox = list.getBoundingClientRect();
    const box = button.getBoundingClientRect();

    list.scrollLeft +=
      box.left + box.width / 2 - (listBox.left + listBox.width / 2);
  }

  private load(index: number): void {
    const item = this.items[index];
    const slide = this.slide(index);

    if (slide.dataset.state !== "waiting") return;

    slide.dataset.state = "loading";

    const spinner = this.element("div", "spinner-border lightbox-spinner", {
      role: "status",
    });
    const media =
      item.kind === "embed"
        ? this.element("iframe", "lightbox-embed", {
            title: item.caption || this.labels.title,
            allow:
              "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture",
            allowfullscreen: "",
          })
        : this.element("img", "lightbox-image", {
            alt: item.caption || item.fileName || this.itemLabel(index),
            draggable: "false",
          });

    media.addEventListener("load", () => {
      slide.dataset.state = "loaded";
      spinner.remove();
      this.updateZoomButton();
    });
    media.addEventListener("error", () => {
      const error = this.element("div", "lightbox-message", { role: "alert" });
      const text = this.element("span", "");

      text.textContent = this.labels.error;
      error.append(this.icon("error"), text);
      slide.dataset.state = "error";
      slide.replaceChildren(error);
    });

    slide.append(spinner, media);
    media.src = item.src;
  }

  // ---- zoom

  private image(): HTMLImageElement | null {
    const slide = this.slide();

    return slide.dataset.state === "loaded"
      ? slide.querySelector<HTMLImageElement>(".lightbox-image")
      : null;
  }

  private isZoomed(): boolean {
    return this.slide().classList.contains("lightbox-zoomed");
  }

  /** An image can be zoomed if it is shown smaller than it is */
  private canZoom(): boolean {
    const image = this.image();

    return (
      !!image &&
      image.clientWidth > 0 &&
      (this.isZoomed() || image.naturalWidth > image.clientWidth + 1)
    );
  }

  private updateZoomButton(): void {
    // an image can finish loading after the lightbox was closed
    if (!this.modalElement) return;

    const button = this.find<HTMLButtonElement>("zoom");
    const canZoom = this.canZoom();

    button.hidden = this.items[this.index].kind !== "image";
    button.disabled = !canZoom;
    button.setAttribute("aria-pressed", `${this.isZoomed()}`);
    this.image()?.classList.toggle("lightbox-zoomable", canZoom);
  }

  private toggleZoom(x?: number, y?: number): void {
    if (this.canZoom()) {
      this.setZoom(!this.isZoomed(), x, y);
    }
  }

  /**
   * Shows the image in its original size, the clicked point (or the center) stays in view.
   */
  private setZoom(zoomed: boolean, x?: number, y?: number): void {
    const slide = this.slide();
    const image = this.image();

    if (!image) return;

    const box = image.getBoundingClientRect();
    const left = x === undefined ? 0.5 : (x - box.left) / box.width;
    const top = y === undefined ? 0.5 : (y - box.top) / box.height;

    slide.classList.toggle("lightbox-zoomed", zoomed);

    if (zoomed) {
      slide.scrollLeft =
        image.offsetLeft + left * image.offsetWidth - slide.clientWidth / 2;
      slide.scrollTop =
        image.offsetTop + top * image.offsetHeight - slide.clientHeight / 2;
    }

    this.updateZoomButton();
  }

  // ---- events

  private initEvents(): void {
    const modal = this.modalElement!;
    const onResize = (): void => {
      this.updateZoomButton();
      this.scrollToThumbnail();
    };

    this.carouselElement.addEventListener("slide.bs.carousel", (e) => {
      // not of a carousel inside of an html item
      if (e.target === this.carouselElement) {
        this.update((e as unknown as bootstrap.Carousel.Event).to);
      }
    });
    this.carouselElement.addEventListener("slid.bs.carousel", () =>
      this.updateZoomButton(),
    );

    modal.addEventListener("shown.bs.modal", (e) => {
      if (e.target !== modal) return;

      this.isOpening = false;
      onResize();

      if (this.isClosedWhileOpening) this.hide();
    });
    window.addEventListener("resize", onResize);

    modal.addEventListener("hidden.bs.modal", (e) => {
      if (e.target !== modal) return;

      window.removeEventListener("resize", onResize);
      this.carousel.dispose();
      this.modal.dispose();
      modal.remove();
      this.modalElement = undefined;
      this.el.focus({ preventScroll: true });
    });

    if (this.settings.keyboard) {
      modal.addEventListener("keydown", (e) => this.onKeydown(e));
    }

    this.initPointer();
  }

  private onKeydown(e: KeyboardEvent): void {
    // Bootstrap closes the lightbox, but not while it fades in
    if (e.key === "Escape" && this.isOpening) {
      this.hide();
      return;
    }

    if (
      this.items.length < 2 ||
      e.altKey ||
      e.ctrlKey ||
      e.metaKey ||
      (e.target as HTMLElement).closest(".lightbox-html")
    ) {
      return;
    }

    const isRtl = document.documentElement.dir === "rtl";

    switch (e.key) {
      case "ArrowLeft":
        this.carousel[isRtl ? "next" : "prev"]();
        break;
      case "ArrowRight":
        this.carousel[isRtl ? "prev" : "next"]();
        break;
      case "Home":
        this.carousel.to(0);
        break;
      case "End":
        this.carousel.to(this.items.length - 1);
        break;
      default:
        return;
    }

    e.preventDefault();
  }

  /**
   * A click on the image zooms it, one next to it closes the lightbox, a zoomed image is moved with the mouse.
   */
  private initPointer(): void {
    const inner = this.carouselElement.firstElementChild!;
    let start: { x: number; y: number; left: number; top: number } | undefined;
    let moved = false;

    ["pointerdown", "pointermove", "pointerup"].forEach((name) =>
      inner.addEventListener(name, (event) => {
        const e = event as PointerEvent;

        if (name === "pointerdown") moved = false;

        if (!this.isZoomed()) return;

        // a zoomed image is moved, the swipe of the carousel must not see it
        e.stopPropagation();

        if (e.pointerType !== "mouse") return;

        const slide = this.slide();

        if (name === "pointerdown" && e.button === 0) {
          start = {
            x: e.clientX,
            y: e.clientY,
            left: slide.scrollLeft,
            top: slide.scrollTop,
          };
        } else if (name === "pointermove" && start && e.buttons & 1) {
          const x = e.clientX - start.x;
          const y = e.clientY - start.y;

          moved = moved || Math.abs(x) + Math.abs(y) > 4;
          slide.scrollLeft = start.left - x;
          slide.scrollTop = start.top - y;
        } else {
          start = undefined;
        }
      }),
    );

    this.modalElement!.addEventListener("click", (e) => {
      const target = e.target as HTMLElement;

      if (moved) {
        moved = false;
      } else if (target.matches(".lightbox-image")) {
        this.toggleZoom(e.clientX, e.clientY);
      } else if (
        this.settings.backdrop === true &&
        target.matches(".lightbox, .modal-dialog, .lightbox-slide")
      ) {
        this.hide();
      }
    });
  }

  static initialize(this: HTMLElement, e: Event): void {
    const { ctrlKey, metaKey, shiftKey } = e as MouseEvent;

    // the user opens the link in a new tab or window
    if (ctrlKey || metaKey || shiftKey) return;

    e.preventDefault();
    new Lightbox(this).show();
  }
}

document
  .querySelectorAll(Lightbox.defaultSelector)
  .forEach((el) => el.addEventListener("click", Lightbox.initialize));

if (typeof window !== "undefined" && (window as any).bootstrap) {
  (window as any).bootstrap.Lightbox = Lightbox;
}

export default Lightbox;
