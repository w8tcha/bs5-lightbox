/*!
 * Lightbox for Bootstrap 5 v1.8.7 (https://trvswgnr.github.io/bs5-lightbox/)
 * Copyright 2026 Travis Aaron Wagner (https://github.com/trvswgnr/)
 * Licensed under MIT (https://github.com/trvswgnr/bs5-lightbox/blob/main/LICENSE)
 */
import * as e from "bootstrap";
// src/bs5-lightbox.ts
var t = class t {
	hash;
	settings;
	modalOptions;
	carouselOptions;
	el;
	src;
	sources;
	type;
	carouselElement;
	modalElement;
	modal;
	carousel;
	static allowedEmbedTypes = [
		"embed",
		"youtube",
		"vimeo",
		"instagram",
		"url"
	];
	static allowedMediaTypes = [
		...t.allowedEmbedTypes,
		"image",
		"html"
	];
	static defaultSelector = "[data-toggle=\"lightbox\"]";
	constructor(t, n = {}) {
		this.hash = this.randomHash(), this.settings = Object.assign({}, e.Modal.Default, e.Carousel.Default, {
			interval: !1,
			target: "[data-toggle=\"lightbox\"]",
			gallery: "",
			size: "xl",
			constrain: !0
		}, n), this.modalOptions = this.setOptionsFromSettings(e.Modal.Default), this.carouselOptions = this.setOptionsFromSettings(e.Carousel.Default), typeof t == "string" && (this.settings.target = t, t = document.querySelector(t)), this.el = t, this.type = t.dataset.type || "", t.dataset.size && (this.settings.size = t.dataset.size), this.src = this.getSrc(t), this.sources = this.getGalleryItems(), this.createCarousel(), this.createModal();
	}
	show() {
		document.body.appendChild(this.modalElement), this.modal.show();
	}
	hide() {
		this.modal.hide();
	}
	setOptionsFromSettings(e) {
		return Object.keys(e).reduce((e, t) => Object.assign(e, { [t]: this.settings[t] }), {});
	}
	getSrc(e) {
		let t = e.dataset.src || e.dataset.remote || e.href || "https://placehold.co/1600x900";
		if (e.dataset.type === "html" || e.dataset.type === "image") return t;
		/https?:\/\//.test(t) || (t = window.location.origin + t);
		let n = new URL(t);
		return (e.dataset.footer || e.dataset.caption) && n.searchParams.set("caption", e.dataset.footer || e.dataset.caption || ""), n.toString();
	}
	getGalleryItems() {
		let e;
		if (this.settings.gallery) {
			if (Array.isArray(this.settings.gallery)) return this.settings.gallery;
			e = this.settings.gallery;
		} else this.el.dataset.gallery && (e = this.el.dataset.gallery);
		return e ? [...new Set(Array.from(document.querySelectorAll(`[data-gallery="${e}"]`), (e) => {
			let t = e;
			return `${t.dataset.type || ""}${this.getSrc(t)}`;
		}))] : [`${this.type || ""}${this.src}`];
	}
	escapeHtml(e) {
		return e.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
	}
	getYoutubeId(e) {
		let t = e.match(/^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/);
		return t && t[2].length === 11 ? t[2] : !1;
	}
	getYoutubeLink(e) {
		let t = this.getYoutubeId(e);
		if (!t) return !1;
		let n = e.split("?");
		return `https://www.youtube.com/embed/${t}${n.length > 1 ? `?${n[1]}` : ""}`;
	}
	getInstagramEmbed(e) {
		if (/instagram/.test(e)) return e += /\/embed$/.test(e) ? "" : "/embed", `<iframe src="${this.escapeHtml(e)}" class="start-50 translate-middle-x" style="max-width: 500px" frameborder="0" scrolling="no" allowtransparency="true"></iframe>`;
	}
	isEmbed(e) {
		let n = RegExp(`(${t.allowedEmbedTypes.join("|")})`).test(e), r = /\.(png|jpe?g|gif|svg|webp)/i.test(e) || this.el.dataset.type === "image";
		return n || !r;
	}
	createCarousel() {
		let n = document.createElement("template"), r = t.allowedMediaTypes.join("|"), i = this.sources.map((e, t) => {
			e = e.replace(/\/$/, "");
			let n = RegExp(`^(${r})`, "i"), i = /^html/.test(e), a = /^image/.test(e);
			n.test(e) && (e = e.replace(n, ""));
			let o = this.settings.constrain ? "mw-100 mh-100 h-auto w-auto m-auto top-0 end-0 bottom-0 start-0" : "h-100 w-100", s = new URLSearchParams(e.split("?")[1]), c = "", l = e;
			if (s.get("caption")) try {
				let t = new URL(e);
				t.searchParams.delete("caption"), l = t.toString(), c = `<div class="d-none d-md-block" style="z-index:2"><p class="text-bg-dark text-center p-1">${this.escapeHtml(s.get("caption") || "")}</p></div>`;
			} catch {
				l = e;
			}
			let u = `<img src="${this.escapeHtml(l)}" class="d-block ${o} img-fluid" style="z-index: 1; object-fit: contain;" />`, d = "", f = this.getInstagramEmbed(e), p = this.getYoutubeLink(e);
			return this.isEmbed(e) && !a && (p && (e = p, d = "title=\"YouTube video player\" frameborder=\"0\" allow=\"accelerometer autoplay clipboard-write encrypted-media gyroscope picture-in-picture\""), u = f || `<img src="${this.escapeHtml(e)}" ${d} class="d-block mw-100 mh-100 h-auto w-auto m-auto top-0 end-0 bottom-0 start-0 img-fluid" style="z-index: 1; object-fit: contain;" />`), i && (u = e), `
          <div class="carousel-item ${t ? "" : "active"}" style="min-height: 100px">
            <div class="position-absolute top-50 start-50 translate-middle text-white"><div class="spinner-border" style="width: 3rem; height: 3rem" role="status"></div></div>
            <div class="ratio ratio-16x9" style="background-color: #000;">${u}</div>
            ${c}
          </div>`;
		}).join(""), a = this.sources.length < 2 ? "" : `
        <button id="#lightboxCarousel-${this.hash}-prev" class="carousel-control-prev" type="button" data-bs-target="#lightboxCarousel-${this.hash}" data-bs-slide="prev">
          <span class="btn btn-primary carousel-control-prev-icon" aria-hidden="true"></span>
          <span class="visually-hidden">Previous</span>
        </button>
        <button id="#lightboxCarousel-${this.hash}-next" class="carousel-control-next" type="button" data-bs-target="#lightboxCarousel-${this.hash}" data-bs-slide="next">
          <span class="btn btn-primary carousel-control-next-icon" aria-hidden="true"></span>
          <span class="visually-hidden">Next</span>
        </button>`, o = `
      <div class="carousel-indicators" style="bottom: -40px">
        ${this.sources.map((e, t) => `
            <button type="button" data-bs-target="#lightboxCarousel-${this.hash}" data-bs-slide-to="${t}" class="${t === 0 ? "active" : ""}" aria-current="${t === 0 ? "true" : "false"}" aria-label="Slide ${t + 1}"></button>`).join("")}
      </div>`;
		n.innerHTML = `
      <div id="lightboxCarousel-${this.hash}" class="lightbox-carousel carousel slide" data-bs-ride="carousel" data-bs-interval="${this.carouselOptions.interval}">
        <div class="carousel-inner">${i}</div>
        ${o}
        ${a}
      </div>`.trim(), this.carouselElement = n.content.firstChild;
		let s = {
			...this.carouselOptions,
			keyboard: !1
		};
		this.carousel = new e.Carousel(this.carouselElement, s);
		let c = this.type && this.type !== "image" ? this.type + this.src : this.src;
		return this.carousel.to(this.findGalleryItemIndex(this.sources, c)), this.carouselOptions.keyboard === !0 && document.addEventListener("keydown", (e) => {
			if (e.code === "ArrowLeft") return document.getElementById(`#lightboxCarousel-${this.hash}-prev`)?.click(), !1;
			if (e.code === "ArrowRight") return document.getElementById(`#lightboxCarousel-${this.hash}-next`)?.click(), !1;
		}), this.carousel;
	}
	findGalleryItemIndex(e, t) {
		return e.findIndex((e) => e.includes(t)) || 0;
	}
	createModal() {
		let t = document.createElement("template");
		return t.innerHTML = `
      <div class="modal lightbox fade" id="lightboxModal-${this.hash}" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered modal-${this.settings.size}">
          <div class="modal-content border-0 bg-transparent">
            <div class="modal-body p-0">
              <button type="button" class="btn-close position-absolute p-3" data-bs-dismiss="modal" aria-label="Close" style="top: -15px;right:-40px"></button>
            </div>
          </div>
        </div>
      </div>`.trim(), this.modalElement = t.content.firstChild, this.modalElement.querySelector(".modal-body")?.appendChild(this.carouselElement), this.modalElement.addEventListener("hidden.bs.modal", () => this.modalElement.remove()), this.modalElement.querySelector("[data-bs-dismiss]")?.addEventListener("click", () => this.modal.hide()), this.modal = new e.Modal(this.modalElement, this.modalOptions), this.modal;
	}
	randomHash(e = 8) {
		return Array.from({ length: e }, () => Math.floor(Math.random() * 36).toString(36)).join("");
	}
	static initialize(e) {
		e.preventDefault(), new t(this).show();
	}
};
document.querySelectorAll(t.defaultSelector).forEach((e) => e.addEventListener("click", t.initialize)), typeof window < "u" && window.bootstrap && (window.bootstrap.Lightbox = t);
export { t as default };

//# sourceMappingURL=bs5-lightbox.js.map