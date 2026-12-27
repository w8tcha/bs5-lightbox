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
  // The time (ms) until the next item is shown, false = only by the user
  interval?: number | false;
  // The target element selector to trigger lightbox events
  target?: string;
  // Optional gallery of elements or string containing gallery name
  gallery?: string | string[];
  // Size of lightbox. Can also be controlled via data-size attribute on the trigger element.
  size?: "sm" | "lg" | "xl" | "fullscreen" | string;
  // Don't allow images to be larger than their original size
  constrain?: boolean;
  // Show the previews of the gallery
  thumbnails?: boolean;
  labels?: Partial<LightboxLabels>;
  icons?: Partial<LightboxIcons>;
  [key: string]: any; // for extended Bootstrap options
}
