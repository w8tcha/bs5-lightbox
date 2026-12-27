/*!
 * Lightbox for Bootstrap 5 v1.9.1 (https://trvswgnr.github.io/bs5-lightbox/)
 * Copyright 2026 Travis Aaron Wagner (https://github.com/trvswgnr/)
 * Licensed under MIT (https://github.com/trvswgnr/bs5-lightbox/blob/main/LICENSE)
 */
import * as e from "bootstrap";
// src/bs5-lightbox.ts
var t = (e) => `<svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${e}</svg>`, n = {
	close: t("<path d=\"M6 6l12 12M18 6L6 18\"/>"),
	previous: t("<path d=\"M15 5l-7 7 7 7\"/>"),
	next: t("<path d=\"M9 5l7 7-7 7\"/>"),
	zoom: t("<circle cx=\"10.5\" cy=\"10.5\" r=\"6.5\"/><path d=\"M15.5 15.5L21 21M10.5 7.5v6M7.5 10.5h6\"/>"),
	original: t("<path d=\"M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5\"/>"),
	download: t("<path d=\"M12 4v11M7 11l5 5 5-5M4 20h16\"/>"),
	error: t("<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M12 7.5v5.5M12 16.5v.01\"/>")
}, r = {
	title: "Image viewer",
	close: "Close",
	previous: "Previous",
	next: "Next",
	zoom: "Zoom",
	original: "Open original",
	download: "Download",
	item: "Image {0} of {1}",
	error: "The image could not be loaded."
}, i = /\.(png|jpe?g|jfif|gif|svg|webp|avif|bmp|ico)$/i, a = class t {
	settings;
	labels;
	icons;
	el;
	items;
	index;
	modalElement;
	carouselElement;
	modal;
	isOpening = !1;
	isClosedWhileOpening = !1;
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
	static defaults = {};
	constructor(i, a = {}) {
		this.settings = {
			...e.Modal.Default,
			...e.Carousel.Default,
			interval: !1,
			target: t.defaultSelector,
			gallery: "",
			size: "fullscreen",
			constrain: !0,
			thumbnails: !0,
			...t.defaults,
			...a
		}, this.labels = {
			...r,
			...t.defaults.labels,
			...a.labels
		}, this.icons = {
			...n,
			...t.defaults.icons,
			...a.icons
		}, typeof i == "string" && (this.settings.target = i, i = document.querySelector(i)), this.el = i, i.dataset.size && (this.settings.size = i.dataset.size);
		let o = this.getItem(i);
		this.items = this.getGalleryItems(o), this.index = Math.max(this.items.findIndex((e) => this.isSame(e, o)), 0);
	}
	show() {
		this.modalElement || (this.create(), this.isOpening = !0, this.isClosedWhileOpening = !1), document.body.appendChild(this.modalElement), this.modal.show(), this.isOpening && this.settings.focus && this.modalElement.focus();
	}
	hide() {
		this.isOpening ? this.isClosedWhileOpening = !0 : this.modalElement && this.modal.hide();
	}
	getItem(e) {
		let t = e.dataset.type || "", n = e.dataset.src || e.dataset.remote || e.href || "https://placehold.co/1600x900", r = e.title || e.dataset.bsOriginalTitle || e.dataset.title || "", a = e.dataset.caption || e.dataset.footer || "", o = e instanceof HTMLImageElement ? e : e.querySelector("img"), s = i.test(r);
		return {
			...this.getMedia(t, n),
			caption: a || (s ? "" : r),
			fileName: s ? r : "",
			thumbnail: o ? o.currentSrc || o.src : ""
		};
	}
	getItemOfSource(e) {
		let n = t.allowedMediaTypes.find((t) => e.startsWith(t) && (t === "html" || /^(https?:|\/|data:)/i.test(e.slice(t.length)))) || "", r = e.slice(n.length), i = "";
		if (n !== "html" && /[?&]caption=/.test(r)) try {
			let e = new URL(r, document.baseURI);
			i = e.searchParams.get("caption") || "", e.searchParams.delete("caption"), r = e.toString();
		} catch {}
		return {
			...this.getMedia(n, r),
			caption: i,
			fileName: "",
			thumbnail: ""
		};
	}
	getGalleryItems(e) {
		let { gallery: t } = this.settings, n = [];
		if (Array.isArray(t)) n = t.map((e) => this.getItemOfSource(e));
		else {
			let e = t || this.el.dataset.gallery;
			e && (n = Array.from(document.querySelectorAll("[data-gallery]")).filter((t) => t.dataset.gallery === e).map((e) => this.getItem(e)));
		}
		return (n = n.filter((e, t) => n.findIndex((t) => this.isSame(e, t)) === t)).length ? n : [e];
	}
	isSame(e, t) {
		return e.kind === t.kind && e.src === t.src;
	}
	getMedia(e, t) {
		if (e === "html") return {
			kind: "html",
			src: t
		};
		let n = this.parse(t);
		if (!n) return {
			kind: "image",
			src: t
		};
		if (e !== "image") {
			let t = this.getEmbedUrl(n);
			if (t) return {
				kind: "embed",
				src: t
			};
			if ((e === "embed" || e === "url") && this.isWebAddress(n)) return {
				kind: "embed",
				src: n.toString()
			};
		}
		return {
			kind: "image",
			src: n.toString()
		};
	}
	parse(e) {
		try {
			return new URL(e, document.baseURI);
		} catch {}
	}
	isWebAddress(e) {
		return e.protocol === "https:" || e.protocol === "http:";
	}
	getEmbedUrl(e) {
		if (!this.isWebAddress(e)) return;
		let t = e.hostname.replace(/^(www|m)\./, ""), n = new URLSearchParams(e.search);
		n.delete("v"), n.delete("caption");
		let r = n.toString() ? `?${n}` : "";
		if (t === "youtu.be" || /^youtube(-nocookie)?\.com$/.test(t)) {
			let n = t === "youtu.be" ? e.pathname.slice(1) : e.searchParams.get("v") || /^\/(?:embed|shorts|live|v)\/([^/]+)/.exec(e.pathname)?.[1];
			return n && /^[\w-]{11}$/.test(n) ? `https://www.youtube.com/embed/${n}${r}` : void 0;
		}
		if (t === "vimeo.com" || t === "player.vimeo.com") {
			let t = /^\/(?:video\/)?(\d+)/.exec(e.pathname)?.[1];
			return t ? `https://player.vimeo.com/video/${t}${r}` : void 0;
		}
		if (t === "instagram.com") {
			let t = /^\/(?:p|reel|tv)\/[\w-]+/.exec(e.pathname)?.[0];
			return t ? `https://www.instagram.com${t}/embed` : void 0;
		}
	}
	element(e, t, n = {}) {
		let r = document.createElement(e);
		return r.className = t, Object.entries(n).forEach(([e, t]) => r.setAttribute(e, t)), r;
	}
	button(e, t, n = "") {
		let r = this.element(e, `lightbox-btn lightbox-${t} ${n}`.trim(), {
			title: this.labels[t],
			"aria-label": this.labels[t]
		});
		return e === "button" && r.setAttribute("type", "button"), r.append(this.icon(t)), r;
	}
	icon(e) {
		let t = this.element("span", "lightbox-icon", { "aria-hidden": "true" });
		return t.innerHTML = this.icons[e], t;
	}
	itemLabel(e) {
		return this.labels.item.replace("{0}", `${e + 1}`).replace("{1}", `${this.items.length}`);
	}
	create() {
		this.modalElement = this.element("div", "modal lightbox fade", {
			tabindex: "-1",
			"aria-label": this.labels.title
		});
		let t = this.element("div", `modal-dialog modal-dialog-centered modal-${this.settings.size}`), n = this.element("div", "modal-content lightbox-content"), r = this.element("div", "lightbox-stage");
		if (r.append(this.createCarousel()), this.items.length > 1) {
			let e = this.button("button", "previous", "lightbox-arrow"), t = this.button("button", "next", "lightbox-arrow");
			e.addEventListener("click", () => this.carousel.prev()), t.addEventListener("click", () => this.carousel.next()), r.append(e, t);
		}
		n.append(this.createToolbar(), r, this.createFooter()), t.append(n), this.modalElement.append(t), this.initEvents(), this.carousel = new e.Carousel(this.carouselElement, {
			...this.pickOptions(e.Carousel.Default),
			ride: this.settings.interval ? "carousel" : !1,
			keyboard: !1
		}), this.modal = new e.Modal(this.modalElement, {
			...this.pickOptions(e.Modal.Default),
			backdrop: !1
		}), this.update(this.index);
	}
	pickOptions(e) {
		return Object.fromEntries(Object.keys(e).map((e) => [e, this.settings[e]]));
	}
	createToolbar() {
		let e = this.element("div", "lightbox-toolbar"), t = this.element("div", "lightbox-actions"), n = this.button("button", "zoom");
		n.addEventListener("click", () => this.toggleZoom());
		let r = this.button("a", "original");
		r.target = "_blank", r.rel = "noopener noreferrer";
		let i = this.button("button", "close");
		return i.addEventListener("click", () => this.hide()), t.append(n, r, this.button("a", "download"), i), e.append(this.element("span", "lightbox-counter"), this.element("span", "lightbox-title"), t), e;
	}
	createFooter() {
		let e = this.element("div", "lightbox-footer");
		if (e.append(this.element("div", "lightbox-caption", { "aria-live": "polite" })), this.items.length > 1 && this.settings.thumbnails) {
			let t = this.element("div", "lightbox-thumbnails");
			this.items.forEach((e, n) => {
				let r = this.element("button", "lightbox-thumbnail", {
					type: "button",
					"aria-label": [this.itemLabel(n), e.caption || e.fileName].filter(Boolean).join(": ")
				});
				if (e.thumbnail) {
					let t = this.element("img", "", { alt: "" });
					t.addEventListener("error", () => t.replaceWith(`${n + 1}`)), t.src = e.thumbnail, r.append(t);
				} else r.textContent = `${n + 1}`;
				r.addEventListener("click", () => this.carousel.to(n)), t.append(r);
			}), e.append(t);
		}
		return e;
	}
	createCarousel() {
		let e = this.element("div", "carousel-inner");
		return this.items.forEach((t, n) => {
			let r = this.element("div", `carousel-item lightbox-slide${n === this.index ? " active" : ""}`, { "data-state": t.kind === "html" ? "loaded" : "waiting" });
			if (t.kind === "html") {
				let e = this.element("div", "lightbox-html");
				e.innerHTML = t.src, r.append(e);
			}
			e.append(r);
		}), this.carouselElement = this.element("div", `carousel slide lightbox-carousel${this.settings.constrain ? "" : " lightbox-stretch"}`), this.carouselElement.append(e), this.carouselElement;
	}
	slide(e = this.index) {
		return this.carouselElement.firstElementChild.children[e];
	}
	find(e) {
		return this.modalElement.querySelector(`.lightbox-${e}`);
	}
	update(e) {
		let t = this.items.length, n = this.items[e];
		this.setZoom(!1), this.index = e, this.items.forEach((t, n) => {
			t.kind === "embed" && n !== e && (this.slide(n).replaceChildren(), this.slide(n).dataset.state = "waiting");
		}), this.load(e), [e + 1, e - 1].forEach((e) => {
			let n = (e + t) % t;
			this.items[n].kind === "image" && this.load(n);
		}), this.find("counter").textContent = t > 1 ? `${e + 1} / ${t}` : "", this.find("title").textContent = n.caption ? n.fileName : "", this.find("caption").textContent = n.caption || n.fileName, this.updateLinks(n), this.modalElement.querySelectorAll(".lightbox-thumbnail").forEach((t, n) => {
			t.classList.toggle("active", n === e), n === e ? t.setAttribute("aria-current", "true") : t.removeAttribute("aria-current");
		}), this.scrollToThumbnail(), this.updateZoomButton();
	}
	updateLinks(e) {
		let t = this.find("original"), n = this.find("download"), r = e.kind === "image" ? this.parse(e.src) : void 0;
		t.hidden = !r || !this.isWebAddress(r), n.hidden = t.hidden || r.origin !== location.origin, n.download = e.fileName, [t, n].forEach((t) => {
			t.hidden ? t.removeAttribute("href") : t.href = e.src;
		});
	}
	scrollToThumbnail() {
		let e = this.modalElement?.querySelector(".lightbox-thumbnail.active"), t = e?.parentElement;
		if (!e || !t) return;
		let n = t.getBoundingClientRect(), r = e.getBoundingClientRect();
		t.scrollLeft += r.left + r.width / 2 - (n.left + n.width / 2);
	}
	load(e) {
		let t = this.items[e], n = this.slide(e);
		if (n.dataset.state !== "waiting") return;
		n.dataset.state = "loading";
		let r = this.element("div", "spinner-border lightbox-spinner", { role: "status" }), i = t.kind === "embed" ? this.element("iframe", "lightbox-embed", {
			title: t.caption || this.labels.title,
			allow: "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture",
			allowfullscreen: ""
		}) : this.element("img", "lightbox-image", {
			alt: t.caption || t.fileName || this.itemLabel(e),
			draggable: "false"
		});
		i.addEventListener("load", () => {
			n.dataset.state = "loaded", r.remove(), this.updateZoomButton();
		}), i.addEventListener("error", () => {
			let e = this.element("div", "lightbox-message", { role: "alert" }), t = this.element("span", "");
			t.textContent = this.labels.error, e.append(this.icon("error"), t), n.dataset.state = "error", n.replaceChildren(e);
		}), n.append(r, i), i.src = t.src;
	}
	image() {
		let e = this.slide();
		return e.dataset.state === "loaded" ? e.querySelector(".lightbox-image") : null;
	}
	isZoomed() {
		return this.slide().classList.contains("lightbox-zoomed");
	}
	canZoom() {
		let e = this.image();
		return !!e && e.clientWidth > 0 && (this.isZoomed() || e.naturalWidth > e.clientWidth + 1);
	}
	updateZoomButton() {
		if (!this.modalElement) return;
		let e = this.find("zoom"), t = this.canZoom();
		e.hidden = this.items[this.index].kind !== "image", e.disabled = !t, e.setAttribute("aria-pressed", `${this.isZoomed()}`), this.image()?.classList.toggle("lightbox-zoomable", t);
	}
	toggleZoom(e, t) {
		this.canZoom() && this.setZoom(!this.isZoomed(), e, t);
	}
	setZoom(e, t, n) {
		let r = this.slide(), i = this.image();
		if (!i) return;
		let a = i.getBoundingClientRect(), o = t === void 0 ? .5 : (t - a.left) / a.width, s = n === void 0 ? .5 : (n - a.top) / a.height;
		r.classList.toggle("lightbox-zoomed", e), e && (r.scrollLeft = i.offsetLeft + o * i.offsetWidth - r.clientWidth / 2, r.scrollTop = i.offsetTop + s * i.offsetHeight - r.clientHeight / 2), this.updateZoomButton();
	}
	initEvents() {
		let e = this.modalElement, t = () => {
			this.updateZoomButton(), this.scrollToThumbnail();
		};
		this.carouselElement.addEventListener("slide.bs.carousel", (e) => {
			e.target === this.carouselElement && this.update(e.to);
		}), this.carouselElement.addEventListener("slid.bs.carousel", () => this.updateZoomButton()), e.addEventListener("shown.bs.modal", (n) => {
			n.target === e && (this.isOpening = !1, t(), this.isClosedWhileOpening && this.hide());
		}), window.addEventListener("resize", t), e.addEventListener("hidden.bs.modal", (n) => {
			n.target === e && (window.removeEventListener("resize", t), this.carousel.dispose(), this.modal.dispose(), e.remove(), this.modalElement = void 0, this.el.focus({ preventScroll: !0 }));
		}), this.settings.keyboard && e.addEventListener("keydown", (e) => this.onKeydown(e)), this.initPointer();
	}
	onKeydown(e) {
		if (e.key === "Escape" && this.isOpening) {
			this.hide();
			return;
		}
		if (this.items.length < 2 || e.altKey || e.ctrlKey || e.metaKey || e.target.closest(".lightbox-html")) return;
		let t = document.documentElement.dir === "rtl";
		switch (e.key) {
			case "ArrowLeft":
				this.carousel[t ? "next" : "prev"]();
				break;
			case "ArrowRight":
				this.carousel[t ? "prev" : "next"]();
				break;
			case "Home":
				this.carousel.to(0);
				break;
			case "End":
				this.carousel.to(this.items.length - 1);
				break;
			default: return;
		}
		e.preventDefault();
	}
	initPointer() {
		let e = this.carouselElement.firstElementChild, t, n = !1;
		[
			"pointerdown",
			"pointermove",
			"pointerup"
		].forEach((r) => e.addEventListener(r, (e) => {
			if (r === "pointerdown" && (n = !1), !this.isZoomed() || (e.stopPropagation(), e.pointerType !== "mouse")) return;
			let i = this.slide();
			if (r === "pointerdown" && e.button === 0) t = {
				x: e.clientX,
				y: e.clientY,
				left: i.scrollLeft,
				top: i.scrollTop
			};
			else if (r === "pointermove" && t && e.buttons & 1) {
				let r = e.clientX - t.x, a = e.clientY - t.y;
				n ||= Math.abs(r) + Math.abs(a) > 4, i.scrollLeft = t.left - r, i.scrollTop = t.top - a;
			} else t = void 0;
		})), this.modalElement.addEventListener("click", (e) => {
			let t = e.target;
			n ? n = !1 : t.matches(".lightbox-image") ? this.toggleZoom(e.clientX, e.clientY) : this.settings.backdrop === !0 && t.matches(".lightbox, .modal-dialog, .lightbox-slide") && this.hide();
		});
	}
	static initialize(e) {
		let { ctrlKey: n, metaKey: r, shiftKey: i } = e;
		n || r || i || (e.preventDefault(), new t(this).show());
	}
};
document.querySelectorAll(a.defaultSelector).forEach((e) => e.addEventListener("click", a.initialize)), typeof window < "u" && window.bootstrap && (window.bootstrap.Lightbox = a);
export { a as default };

//# sourceMappingURL=bs5-lightbox.js.map