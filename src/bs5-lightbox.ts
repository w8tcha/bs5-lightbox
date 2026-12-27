/**
 * Lightbox for Bootstrap 5
 *
 * @file Creates a modal with a lightbox carousel.
 * @module bs5-lightbox
 */

import * as bootstrap from "bootstrap";
import LightboxOptions from "./interfaces/lightboxOptions";

class Lightbox {
  private hash: string;
  private settings: LightboxOptions;
  private modalOptions: bootstrap.Modal.Options;
  private carouselOptions: bootstrap.Carousel.Options;
  private el: HTMLElement;
  private src: string;
  private sources: string[];
  private type: string;
  private carouselElement!: HTMLElement;
  private modalElement!: HTMLElement;
  private modal!: bootstrap.Modal;
  private carousel!: bootstrap.Carousel;

  static allowedEmbedTypes = ["embed", "youtube", "vimeo", "instagram", "url"];
  static allowedMediaTypes = [...Lightbox.allowedEmbedTypes, "image", "html"];
  static defaultSelector = '[data-toggle="lightbox"]';

  constructor(
    el: HTMLElement | string,
    options: Partial<LightboxOptions> = {},
  ) {
    this.hash = this.randomHash();
    this.settings = Object.assign(
      {},
      bootstrap.Modal.Default,
      bootstrap.Carousel.Default,
      {
        interval: false,
        target: '[data-toggle="lightbox"]',
        gallery: "",
        size: "xl",
        constrain: true,
      },
      options,
    );

    this.modalOptions = this.setOptionsFromSettings(bootstrap.Modal.Default);
    this.carouselOptions = this.setOptionsFromSettings(
      bootstrap.Carousel.Default,
    );

    if (typeof el === "string") {
      this.settings.target = el;
      el = document.querySelector(el) as HTMLElement;
    }

    this.el = el;
    this.type = el.dataset.type || "";

    if (el.dataset.size) {
      this.settings.size = el.dataset.size;
    }

    this.src = this.getSrc(el);
    this.sources = this.getGalleryItems();
    this.createCarousel();
    this.createModal();
  }

  show(): void {
    document.body.appendChild(this.modalElement);
    this.modal.show();
  }

  hide(): void {
    this.modal.hide();
  }

  private setOptionsFromSettings(obj: any): any {
    return Object.keys(obj).reduce(
      (p: any, c: string) => Object.assign(p, { [c]: this.settings[c] }),
      {},
    );
  }

  private getSrc(el: HTMLElement): string {
    let src =
      el.dataset.src ||
      el.dataset.remote ||
      (el as HTMLAnchorElement).href ||
      "https://placehold.co/1600x900";

    if (el.dataset.type === "html" || el.dataset.type === "image") {
      return src;
    }

    if (!/https?:\/\//.test(src)) {
      src = window.location.origin + src;
    }

    const url = new URL(src);
    if (el.dataset.footer || el.dataset.caption) {
      url.searchParams.set(
        "caption",
        el.dataset.footer || el.dataset.caption || "",
      );
    }

    return url.toString();
  }

  private getGalleryItems(): string[] {
    let galleryTarget: string | undefined;

    if (this.settings.gallery) {
      if (Array.isArray(this.settings.gallery)) return this.settings.gallery;
      galleryTarget = this.settings.gallery;
    } else if (this.el.dataset.gallery) {
      galleryTarget = this.el.dataset.gallery;
    }

    const gallery = galleryTarget
      ? [
          ...new Set(
            Array.from(
              document.querySelectorAll(`[data-gallery="${galleryTarget}"]`),
              (v: Element) => {
                const el = v as HTMLElement;
                return `${el.dataset.type || ""}${this.getSrc(el)}`;
              },
            ),
          ),
        ]
      : [`${this.type || ""}${this.src}`];

    return gallery;
  }

  /**
   * Encodes a text for the html of the lightbox: the caption and the address of an image can come from a link of a
   * visitor (e.g. the "caption" parameter of the address), they must never add html to the page.
   */
  private escapeHtml(text: string): string {
    return text
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /**
   * Gets the address of the player for a page of YouTube, Vimeo or Instagram. The host is checked: a picture with
   * one of the names somewhere in its address is a picture.
   */
  private getEmbedUrl(src: string): string | undefined {
    let url: URL;

    try {
      url = new URL(src, document.baseURI);
    } catch {
      return undefined;
    }

    if (!/^https?:$/.test(url.protocol)) return undefined;

    const host = url.hostname.replace(/^(www|m)\./, "");
    const params = new URLSearchParams(url.search);
    params.delete("v");
    params.delete("caption");
    const query = params.size ? `?${params}` : "";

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

  private createCarousel(): bootstrap.Carousel {
    const template = document.createElement("template");
    const types = Lightbox.allowedMediaTypes.join("|");

    const slidesHtml = this.sources
      .map((src, i) => {
        src = src.replace(/\/$/, "");
        const regex = new RegExp(`^(${types})`, "i");
        const isHtml = /^html/.test(src);
        const isForcedImage = /^image/.test(src);

        if (regex.test(src)) {
          src = src.replace(regex, "");
        }

        const imgClasses = this.settings.constrain
          ? "mw-100 mh-100 h-auto w-auto m-auto top-0 end-0 bottom-0 start-0"
          : "h-100 w-100";

        const params = new URLSearchParams(src.split("?")[1]);
        let caption = "";
        let url = src;

        if (params.get("caption")) {
          try {
            const urlCleaned = new URL(src);
            urlCleaned.searchParams.delete("caption");
            url = urlCleaned.toString();

            caption = `<div class="d-none d-md-block" style="z-index:2"><p class="text-bg-dark text-center p-1">${this.escapeHtml(
              params.get("caption") || "",
            )}</p></div>`;
          } catch {
            url = src;
          }
        }

        let inner = `<img data-src="${this.escapeHtml(url)}" class="d-block ${imgClasses} img-fluid" style="z-index: 1; object-fit: contain;" />`;
        const embedUrl = isForcedImage ? undefined : this.getEmbedUrl(src);

        if (embedUrl) {
          inner = `<iframe data-src="${this.escapeHtml(embedUrl)}" title="${this.escapeHtml(embedUrl)}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
        }

        if (isHtml) {
          inner = src;
        }

        const spinner = `<div class="position-absolute top-50 start-50 translate-middle text-white"><div class="spinner-border" style="width: 3rem; height: 3rem" role="status"></div></div>`;

        return `
          <div class="carousel-item ${
            !i ? "active" : ""
          }" style="min-height: 100px">
            ${spinner}
            <div class="ratio ratio-16x9" style="background-color: #000;">${inner}</div>
            ${caption}
          </div>`;
      })
      .join("");

    const controlsHtml =
      this.sources.length < 2
        ? ""
        : `
        <button id="#lightboxCarousel-${this.hash}-prev" class="carousel-control-prev" type="button" data-bs-target="#lightboxCarousel-${this.hash}" data-bs-slide="prev">
          <span class="btn btn-primary carousel-control-prev-icon" aria-hidden="true"></span>
          <span class="visually-hidden">Previous</span>
        </button>
        <button id="#lightboxCarousel-${this.hash}-next" class="carousel-control-next" type="button" data-bs-target="#lightboxCarousel-${this.hash}" data-bs-slide="next">
          <span class="btn btn-primary carousel-control-next-icon" aria-hidden="true"></span>
          <span class="visually-hidden">Next</span>
        </button>`;

    const indicatorsHtml = `
      <div class="carousel-indicators" style="bottom: -40px">
        ${this.sources
          .map(
            (_, index) => `
            <button type="button" data-bs-target="#lightboxCarousel-${
              this.hash
            }" data-bs-slide-to="${index}" class="${
              index === 0 ? "active" : ""
            }" aria-current="${
              index === 0 ? "true" : "false"
            }" aria-label="Slide ${index + 1}"></button>`,
          )
          .join("")}
      </div>`;

    template.innerHTML = `
      <div id="lightboxCarousel-${this.hash}" class="lightbox-carousel carousel slide" data-bs-ride="carousel" data-bs-interval="${this.carouselOptions.interval}">
        <div class="carousel-inner">${slidesHtml}</div>
        ${indicatorsHtml}
        ${controlsHtml}
      </div>`.trim();

    this.carouselElement = template.content.firstChild as HTMLElement;

    const options: bootstrap.Carousel.Options = {
      ...this.carouselOptions,
      keyboard: false,
    };

    this.carousel = new bootstrap.Carousel(this.carouselElement, options);

    const start = this.findGalleryItemIndex();

    this.loadSlides(start);
    this.carouselElement.addEventListener("slide.bs.carousel", (e) =>
      this.loadSlides((e as unknown as bootstrap.Carousel.Event).to),
    );
    this.carousel.to(start);

    return this.carousel;
  }

  /**
   * Loads the shown slide and the ones next to it, not all images of the gallery at once.
   */
  private loadSlides(index: number): void {
    const slides = this.carouselElement.querySelectorAll(".carousel-item");

    [index, index + 1, index - 1].forEach((i) => {
      const media = slides[
        (i + slides.length) % slides.length
      ]?.querySelector<HTMLElement>("[data-src]");

      if (media?.dataset.src) {
        media.setAttribute("src", media.dataset.src);
        delete media.dataset.src;
      }
    });
  }

  /**
   * Finds the clicked item in the gallery. The whole address is compared: "?imageId=1" is also a part of "?imageId=12".
   */
  private findGalleryItemIndex(): number {
    const index = this.sources.indexOf(`${this.type}${this.src}`);

    return Math.max(index < 0 ? this.sources.indexOf(this.src) : index, 0);
  }

  private createModal(): bootstrap.Modal {
    const template = document.createElement("template");
    template.innerHTML = `
      <div class="modal lightbox fade" id="lightboxModal-${this.hash}" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered modal-${this.settings.size}">
          <div class="modal-content border-0 bg-transparent">
            <div class="modal-body p-0">
              <button type="button" class="btn-close position-absolute p-3" data-bs-dismiss="modal" aria-label="Close" style="top: -15px;right:-40px"></button>
            </div>
          </div>
        </div>
      </div>`.trim();

    this.modalElement = template.content.firstChild as HTMLElement;
    this.modalElement
      .querySelector(".modal-body")
      ?.appendChild(this.carouselElement);

    this.modalElement.addEventListener("hidden.bs.modal", () =>
      this.modalElement.remove(),
    );
    this.modalElement
      .querySelector("[data-bs-dismiss]")
      ?.addEventListener("click", () => this.modal.hide());

    // on the lightbox and not on the document: the handler is removed together with the lightbox
    if (this.carouselOptions.keyboard === true) {
      this.modalElement.addEventListener("keydown", (e: KeyboardEvent) => {
        if (e.code === "ArrowLeft") {
          this.carousel.prev();
        } else if (e.code === "ArrowRight") {
          this.carousel.next();
        }
      });
    }

    this.modal = new bootstrap.Modal(this.modalElement, this.modalOptions);
    return this.modal;
  }

  private randomHash(length = 8): string {
    return Array.from({ length }, () =>
      Math.floor(Math.random() * 36).toString(36),
    ).join("");
  }

  static initialize(this: HTMLElement, e: Event): void {
    e.preventDefault();
    const lightbox = new Lightbox(this);
    lightbox.show();
  }
}

document
  .querySelectorAll(Lightbox.defaultSelector)
  .forEach((el) => el.addEventListener("click", Lightbox.initialize));

if (typeof window !== "undefined" && (window as any).bootstrap) {
  (window as any).bootstrap.Lightbox = Lightbox;
}

export default Lightbox;
