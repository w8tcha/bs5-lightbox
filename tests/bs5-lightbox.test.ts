import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Lightbox from "../src/bs5-lightbox";
import type LightboxOptions from "../src/interfaces/lightboxOptions";

const $ = <T extends HTMLElement = HTMLElement>(selector: string): T => {
  const el = document.querySelector<T>(selector);
  if (!el) throw new Error(`${selector} not found`);
  return el;
};
const $$ = (selector: string): HTMLElement[] =>
  Array.from(document.querySelectorAll<HTMLElement>(selector));

const slides = (): HTMLElement[] => $$(".lightbox-slide");
const activeIndex = (): number =>
  slides().findIndex((slide) => slide.classList.contains("active"));
const counter = (): string | null => $(".lightbox-counter").textContent;

const once = (name: string): Promise<Event> =>
  new Promise((resolve) =>
    document.addEventListener(name, resolve, { once: true }),
  );

const press = (
  key: string,
  init: KeyboardEventInit = {},
  target = $(".lightbox"),
): KeyboardEvent => {
  const event = new KeyboardEvent("keydown", {
    key,
    bubbles: true,
    cancelable: true,
    ...init,
  });
  target.dispatchEvent(event);
  return event;
};

/** Opens the lightbox and waits until it has faded in */
const open = async (
  el: HTMLElement | string,
  options: Partial<LightboxOptions> = {},
): Promise<Lightbox> => {
  const lightbox = new Lightbox(el, options);
  const shown = once("shown.bs.modal");
  lightbox.show();
  await shown;
  return lightbox;
};

/** Does something that changes the slide and waits until it has changed */
const slideBy = async (action: () => void): Promise<void> => {
  const slid = once("slid.bs.carousel");
  action();
  await slid;
};

const link = (attributes: Record<string, string>, html = ""): HTMLElement => {
  const a = document.createElement("a");
  Object.entries(attributes).forEach(([k, v]) => a.setAttribute(k, v));
  a.innerHTML = html;
  document.body.append(a);
  return a;
};

const gallery = (count = 3): HTMLElement[] =>
  Array.from({ length: count }, (_, i) =>
    link({
      href: `/${i + 1}.jpg`,
      "data-gallery": "g",
      "data-caption": `Caption ${i + 1}`,
    }),
  );

/** jsdom has no layout and loads no images: sets the sizes and fires the event */
const loadImage = (shown = 100, natural = 400): HTMLImageElement => {
  const image = $<HTMLImageElement>(".lightbox-slide.active .lightbox-image");
  const box = { left: 0, top: 0, width: shown, height: shown } as DOMRect;
  Object.defineProperties(image, {
    clientWidth: { value: shown },
    naturalWidth: { value: natural },
    offsetWidth: { value: natural },
    offsetHeight: { value: natural },
  });
  image.getBoundingClientRect = () => box;
  image.dispatchEvent(new Event("load"));
  return image;
};

const pointer = (name: string, init: PointerEventInit = {}): void => {
  $(".lightbox-slide.active").dispatchEvent(
    new PointerEvent(name, { bubbles: true, pointerType: "mouse", ...init }),
  );
};

const close = async (): Promise<void> => {
  const hidden = once("hidden.bs.modal");
  $(".lightbox-close").click();
  await hidden;
};

beforeEach(() => {
  document.body.innerHTML = "";
});

afterEach(async () => {
  if (document.querySelector(".lightbox.show")) await close();
  Lightbox.defaults = {};
  document.documentElement.dir = "";
});

describe("media", () => {
  const id = "dQw4w9WgXcQ";
  const player = `https://www.youtube.com/embed/${id}`;

  it.each([
    [`https://www.youtube.com/watch?v=${id}`, player],
    [`https://youtu.be/${id}`, player],
    [`https://m.youtube.com/shorts/${id}`, player],
    [`https://www.youtube-nocookie.com/embed/${id}`, player],
    [`https://www.youtube.com/watch?v=${id}&start=5`, `${player}?start=5`],
    ["https://vimeo.com/12345", "https://player.vimeo.com/video/12345"],
    [
      "https://player.vimeo.com/video/12345",
      "https://player.vimeo.com/video/12345",
    ],
    [
      "https://www.instagram.com/p/Ab_c-1/",
      "https://www.instagram.com/p/Ab_c-1/embed",
    ],
  ])("shows %s in its player", (href, src) => {
    new Lightbox(link({ href })).show();
    expect($<HTMLIFrameElement>("iframe").src).toBe(src);
  });

  it.each([
    "https://example.com/instagram.jpg",
    "https://example.com/youtube.com/a.jpg",
    "https://notyoutube.com/watch?v=dQw4w9WgXcQ",
    "https://www.youtube.com/watch?v=short",
    "https://vimeo.com/about",
    "https://www.instagram.com/someone/",
    "data:image/gif;base64,R0lGODlhAQABAAAAACw=",
  ])("shows %s as image", (href) => {
    new Lightbox(link({ href })).show();
    expect(document.querySelector("iframe")).toBeNull();
    expect($<HTMLImageElement>(".lightbox-image").src).toBe(href);
  });

  it("keeps the type image for a page of a video", () => {
    const href = `https://youtu.be/${id}`;
    new Lightbox(link({ href, "data-type": "image" })).show();
    expect($<HTMLImageElement>(".lightbox-image").src).toBe(href);
  });

  it("embeds any web address with the type url, but no script", () => {
    new Lightbox(
      link({ href: "https://example.org/page", "data-type": "url" }),
    ).show();
    expect($<HTMLIFrameElement>("iframe").src).toBe("https://example.org/page");

    document.body.innerHTML = "";
    new Lightbox(
      link({ "data-src": "javascript:alert(1)", "data-type": "url" }),
    ).show();
    expect(document.querySelector("iframe")).toBeNull();
  });

  it("uses an invalid address as it is", () => {
    new Lightbox(link({ "data-src": "https://[" })).show();
    expect($(".lightbox-image").getAttribute("src")).toBe("https://[");
    expect($(".lightbox-original").hidden).toBe(true);
  });

  it("shows html", () => {
    new Lightbox(
      link({ "data-type": "html", "data-src": "<b>Hello</b>" }),
    ).show();
    expect($(".lightbox-html").innerHTML).toBe("<b>Hello</b>");
    expect($(".lightbox-zoom").hidden).toBe(true);
  });

  it("prefers data-src, then data-remote, then href", () => {
    const el = link({
      href: "/c.jpg",
      "data-remote": "/b.jpg",
      "data-src": "/a.jpg",
    });
    for (const name of ["a", "b", "c"]) {
      new Lightbox(el).show();
      expect($<HTMLImageElement>(".lightbox-image").src).toBe(
        `https://example.com/${name}.jpg`,
      );
      $(".lightbox").remove();
      el.removeAttribute(name === "a" ? "data-src" : "data-remote");
    }
  });
});

describe("texts and links", () => {
  it("shows the title as caption", () => {
    new Lightbox(link({ href: "/a.jpg", title: "A <i>tree</i>" })).show();
    expect($(".lightbox-caption").textContent).toBe("A <i>tree</i>");
    expect($(".lightbox-title").textContent).toBe("");
    expect(counter()).toBe("");
  });

  it("shows a file name in the toolbar if there is a caption", () => {
    new Lightbox(
      link({ href: "/a", title: "tree.jpg", "data-caption": "A tree" }),
    ).show();
    expect($(".lightbox-caption").textContent).toBe("A tree");
    expect($(".lightbox-title").textContent).toBe("tree.jpg");
    expect($<HTMLAnchorElement>(".lightbox-download").download).toBe(
      "tree.jpg",
    );
  });

  it("shows a file name as caption if there is no other", () => {
    new Lightbox(link({ href: "/a", title: "tree.jpg" })).show();
    expect($(".lightbox-caption").textContent).toBe("tree.jpg");
  });

  it("offers the download only for files of the own site", () => {
    new Lightbox(link({ href: "/a.jpg" })).show();
    expect($(".lightbox-download").hidden).toBe(false);

    document.body.innerHTML = "";
    new Lightbox(link({ href: "https://example.org/a.jpg" })).show();
    expect($(".lightbox-original").hidden).toBe(false);
    expect($(".lightbox-download").hidden).toBe(true);
    expect($(".lightbox-download").hasAttribute("href")).toBe(false);
  });

  it("merges the labels and icons of the defaults and the options", () => {
    Lightbox.defaults = {
      labels: { close: "Schließen", next: "Weiter" },
      icons: { close: "<i>x</i>" },
    };
    gallery();
    new Lightbox($("a"), { labels: { next: "Vor" } }).show();
    expect($(".lightbox-close").title).toBe("Schließen");
    expect($(".lightbox-close i").textContent).toBe("x");
    expect($(".lightbox-next").title).toBe("Vor");
    expect($(".lightbox-previous").title).toBe("Previous");
  });

  it("uses the size of the element", () => {
    new Lightbox(link({ href: "/a.jpg", "data-size": "lg" })).show();
    expect($(".modal-dialog").classList).toContain("modal-lg");
  });

  it("stretches the images without constrain", () => {
    new Lightbox(link({ href: "/a.jpg" }), { constrain: false }).show();
    expect($(".lightbox-carousel").classList).toContain("lightbox-stretch");
  });
});

describe("gallery", () => {
  it("starts with the clicked image", () => {
    new Lightbox(gallery()[1]).show();
    expect(activeIndex()).toBe(1);
    expect(counter()).toBe("2 / 3");
    expect($(".lightbox-caption").textContent).toBe("Caption 2");
    expect($$(".lightbox-thumbnail")[1].getAttribute("aria-current")).toBe(
      "true",
    );
  });

  it("shows the same image only once", () => {
    gallery(2);
    new Lightbox(gallery(2)[1]).show();
    expect(slides()).toHaveLength(2);
    expect(activeIndex()).toBe(1);
  });

  it("only loads the shown image and the ones next to it", () => {
    new Lightbox(gallery(5)[0]).show();
    expect(slides().map((slide) => slide.dataset.state)).toEqual([
      "loading",
      "loading",
      "waiting",
      "waiting",
      "loading",
    ]);
  });

  it("takes an array of addresses with types and captions", () => {
    new Lightbox(link({ href: "/1.jpg" }), {
      gallery: [
        "/1.jpg?caption=One",
        "youtubehttps://youtu.be/dQw4w9WgXcQ",
        "html<p>Three</p>",
        "https://[?caption=x",
      ],
    }).show();
    expect(slides()).toHaveLength(4);
    expect(activeIndex()).toBe(0);
    expect($(".lightbox-caption").textContent).toBe("One");
    expect($(".lightbox-html").textContent).toBe("Three");
  });

  it("shows the previews, or the number without one", () => {
    link(
      { href: "/1.jpg", "data-gallery": "g" },
      '<img src="https://example.com/1s.jpg">',
    );
    link({ href: "/2.jpg", "data-gallery": "g" });
    new Lightbox($("a")).show();
    const [first, second] = $$(".lightbox-thumbnail");
    const image = first.querySelector("img")!;
    expect(image.src).toBe("https://example.com/1s.jpg");
    expect(second.textContent).toBe("2");

    image.dispatchEvent(new Event("error"));
    expect(first.textContent).toBe("1");
  });

  it("can hide the previews", () => {
    new Lightbox(gallery()[0], { thumbnails: false }).show();
    expect($$(".lightbox-thumbnail")).toHaveLength(0);
  });

  it("changes the image with the arrows and the previews", async () => {
    await open(gallery()[0]);
    await slideBy(() => $(".lightbox-next").click());
    expect(counter()).toBe("2 / 3");
    await slideBy(() => $(".lightbox-previous").click());
    expect(counter()).toBe("1 / 3");
    await slideBy(() => $$(".lightbox-thumbnail")[2].click());
    expect(counter()).toBe("3 / 3");
    expect(activeIndex()).toBe(2);
  });

  it("stops a video that is no longer shown", async () => {
    await open(link({ href: "https://vimeo.com/1" }), {
      gallery: ["https://vimeo.com/1", "/2.jpg"],
    });
    expect($$("iframe")).toHaveLength(1);
    await slideBy(() => $(".lightbox-next").click());
    expect($$("iframe")).toHaveLength(0);
    await slideBy(() => $(".lightbox-previous").click());
    expect($$("iframe")).toHaveLength(1);
  });
});

describe("keyboard", () => {
  it("changes the image", async () => {
    await open(gallery()[0]);
    for (const [key, expected] of [
      ["ArrowRight", "2 / 3"],
      ["ArrowLeft", "1 / 3"],
      ["End", "3 / 3"],
      ["Home", "1 / 3"],
    ]) {
      await slideBy(() => {
        expect(press(key).defaultPrevented).toBe(true);
      });
      expect(counter()).toBe(expected);
    }
  });

  it("swaps the arrow keys from right to left", async () => {
    document.documentElement.dir = "rtl";
    await open(gallery()[0]);
    await slideBy(() => press("ArrowLeft"));
    expect(counter()).toBe("2 / 3");
    await slideBy(() => press("ArrowRight"));
    expect(counter()).toBe("1 / 3");
  });

  it("ignores other keys, shortcuts and keys in html items", async () => {
    await open(link({ "data-type": "html", "data-src": "<input>" }), {
      gallery: ["html<input>", "/2.jpg"],
    });
    expect(press("a").defaultPrevented).toBe(false);
    expect(press("ArrowRight", { altKey: true }).defaultPrevented).toBe(false);
    expect(press("ArrowRight", {}, $("input")).defaultPrevented).toBe(false);
    expect(counter()).toBe("1 / 2");
  });

  it("works while the lightbox fades in", async () => {
    const shown = once("shown.bs.modal");
    new Lightbox(gallery()[0]).show();
    expect(document.activeElement).toBe($(".lightbox"));
    press("ArrowRight");
    expect(counter()).toBe("2 / 3");
    await shown;
  });

  it("can be turned off", async () => {
    await open(gallery()[0], { keyboard: false });
    expect(press("ArrowRight").defaultPrevented).toBe(false);
    expect(counter()).toBe("1 / 3");
  });
});

describe("closing", () => {
  it("removes the lightbox, focuses the link and can be opened again", async () => {
    const el = link({ href: "/a.jpg" });
    const lightbox = await open(el);
    await close();
    expect(document.querySelector(".lightbox")).toBeNull();
    expect(document.activeElement).toBe(el);

    // nothing to close
    expect(() => lightbox.hide()).not.toThrow();

    const shown = once("shown.bs.modal");
    lightbox.show();
    await shown;
    expect($$(".lightbox")).toHaveLength(1);
  });

  it("closes with Escape while it fades in", async () => {
    const hidden = once("hidden.bs.modal");
    new Lightbox(link({ href: "/a.jpg" })).show();
    press("Escape");
    await hidden;
    expect(document.querySelector(".lightbox")).toBeNull();
  });

  it("closes with a click next to the image", async () => {
    await open(link({ href: "/a.jpg" }));
    const hidden = once("hidden.bs.modal");
    $(".lightbox-slide").click();
    await hidden;
    expect(document.querySelector(".lightbox")).toBeNull();
  });

  it("stays open with a static backdrop", async () => {
    const lightbox = await open(link({ href: "/a.jpg" }), {
      backdrop: "static",
    });
    const hide = vi.spyOn(lightbox, "hide");
    $(".lightbox-slide").click();
    expect(hide).not.toHaveBeenCalled();
  });

  it("ignores an image that is loaded after it was closed", async () => {
    await open(link({ href: "/a.jpg" }));
    const slide = $(".lightbox-slide");
    const image = $(".lightbox-image");
    await close();
    image.dispatchEvent(new Event("load"));
    expect(slide.dataset.state).toBe("loaded");
  });
});

describe("loading and zoom", () => {
  it("shows a message if an image could not be loaded", () => {
    new Lightbox(link({ href: "/a.jpg" })).show();
    $(".lightbox-image").dispatchEvent(new Event("error"));
    expect($("[role=alert]").textContent).toBe(
      "The image could not be loaded.",
    );
    expect($(".lightbox-slide").dataset.state).toBe("error");
    expect(document.querySelector(".lightbox-spinner")).toBeNull();
  });

  it("zooms with the button", async () => {
    await open(link({ href: "/a.jpg" }));
    const zoom = $<HTMLButtonElement>(".lightbox-zoom");
    expect(zoom.disabled).toBe(true);

    loadImage();
    expect(document.querySelector(".lightbox-spinner")).toBeNull();
    expect(zoom.disabled).toBe(false);

    zoom.click();
    expect(zoom.getAttribute("aria-pressed")).toBe("true");
    expect($(".lightbox-slide").classList).toContain("lightbox-zoomed");
    // the center
    expect($(".lightbox-slide").scrollLeft).toBe(200);

    zoom.click();
    expect(zoom.getAttribute("aria-pressed")).toBe("false");
  });

  it("does not zoom an image that is shown in its size", async () => {
    await open(link({ href: "/a.jpg" }));
    loadImage(100, 100).click();
    expect($<HTMLButtonElement>(".lightbox-zoom").disabled).toBe(true);
    expect($$(".lightbox-zoomed")).toHaveLength(0);
  });

  it("zooms to the clicked point", async () => {
    await open(link({ href: "/a.jpg" }));
    loadImage().dispatchEvent(
      new MouseEvent("click", { bubbles: true, clientX: 25, clientY: 75 }),
    );
    expect($(".lightbox-slide").scrollLeft).toBe(100);
    expect($(".lightbox-slide").scrollTop).toBe(300);
  });

  it("moves a zoomed image with the mouse, without closing", async () => {
    const lightbox = await open(link({ href: "/a.jpg" }));
    const hide = vi.spyOn(lightbox, "hide");
    loadImage();
    $(".lightbox-zoom").click();

    pointer("pointerdown", { button: 0, clientX: 50, clientY: 50 });
    pointer("pointermove", { buttons: 1, clientX: 40, clientY: 30 });
    pointer("pointerup");
    expect($(".lightbox-slide").scrollLeft).toBe(210);
    expect($(".lightbox-slide").scrollTop).toBe(220);

    // the click at the end of the move
    $(".lightbox-slide").click();
    expect(hide).not.toHaveBeenCalled();
    expect($(".lightbox-slide").classList).toContain("lightbox-zoomed");

    // the mouse is no longer pressed
    pointer("pointermove", { buttons: 1, clientX: 0, clientY: 0 });
    expect($(".lightbox-slide").scrollLeft).toBe(210);
  });

  it("leaves touches to the browser", async () => {
    await open(link({ href: "/a.jpg" }));
    loadImage();
    $(".lightbox-zoom").click();
    pointer("pointerdown", { pointerType: "touch", clientX: 50 });
    pointer("pointermove", { pointerType: "touch", buttons: 1, clientX: 0 });
    expect($(".lightbox-slide").scrollLeft).toBe(200);
  });
});

describe("initialize", () => {
  it("opens with a click, but not with a modifier key", () => {
    const el = link({ href: "#a" });
    el.addEventListener("click", Lightbox.initialize);

    const ctrl = new MouseEvent("click", { ctrlKey: true, cancelable: true });
    el.dispatchEvent(ctrl);
    expect(ctrl.defaultPrevented).toBe(false);
    expect(document.querySelector(".lightbox")).toBeNull();

    const click = new MouseEvent("click", { cancelable: true });
    el.dispatchEvent(click);
    expect(click.defaultPrevented).toBe(true);
    expect($$(".lightbox")).toHaveLength(1);
  });

  it("takes a selector", () => {
    link({ href: "/a.jpg", class: "mine" });
    new Lightbox(".mine").show();
    expect($<HTMLImageElement>(".lightbox-image").src).toBe(
      "https://example.com/a.jpg",
    );
  });

  it("initializes the links of the page and registers itself on import", async () => {
    const global = window as unknown as { bootstrap?: { Lightbox?: unknown } };
    const el = link({ href: "#a", "data-toggle": "lightbox" });
    global.bootstrap = {};
    vi.resetModules();

    try {
      const module = await import("../src/bs5-lightbox");
      expect(global.bootstrap.Lightbox).toBe(module.default);
    } finally {
      delete global.bootstrap;
    }

    el.click();
    expect($$(".lightbox")).toHaveLength(1);
  });
});
