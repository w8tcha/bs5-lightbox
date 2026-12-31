# Lightbox for Bootstrap 5

A pure JavaScript Bootstrap 5 lightbox that supports images, galleries, YouTube, Vimeo, and Instagram—built around Bootstrap's Modal and Carousel plugins.

Have you been using [Lightbox for Bootstrap (ekko-lightbox)](https://github.com/ashleydw/lightbox) but recently moved to Bootstrap 5? This is your replacement.

Documentation: https://trvswgnr.github.io/bs5-lightbox/

*FORK* for use in [YAF.NET](https://github.com/YAFNET/YAFNET)

[![Build](https://github.com/w8tcha/bs5-lightbox/actions/workflows/build.yml/badge.svg?branch=main)](https://github.com/w8tcha/bs5-lightbox/actions/workflows/build.yml)
[![Coverage](https://img.shields.io/endpoint?url=https%3A%2F%2Fraw.githubusercontent.com%2Fw8tcha%2Fbs5-lightbox%2Fbadges%2Fcoverage.json)](https://github.com/w8tcha/bs5-lightbox/actions/workflows/build.yml)
[![NPM Version](http://img.shields.io/npm/v/@w8tcha/bs5-lightbox.svg?style=flat)](https://npmjs.org/package/@w8tcha/bs5-lightbox)
[![NPM Downloads](http://img.shields.io/npm/dm/@w8tcha/bs5-lightbox.svg?style=flat)](https://npmjs.org/package/@w8tcha/bs5-lightbox)

<sub>If you enjoy using Bootstrap 5 Lightbox please star this repo.</sub>

### Development on [Version 2](https://github.com/trvswgnr/bs5-lightbox/tree/full-rework) has started—currently looking for contributors!

Use [Issues](https://github.com/trvswgnr/bs5-lightbox/issues) to request new features. If you would like to contribute, send me an email at [lightbox@travisaw.com](mailto:lightbox@travisaw.com).


## Installation
##### Install with NPM:
```shell
npm i @w8tcha/bs5-lightbox
```

Lightbox for Bootstrap 5 will automatically initialize on import:
```js
import '@w8tcha/bs5-lightbox'
```
By default it will target elements with the `data-toggle="lightbox"` attribute.

If you want to target a different element, import the `Lightbox` class and instantiate it:
```js
import Lightbox from '@w8tcha/bs5-lightbox'

for (const el of document.querySelectorAll('.my-lightbox-toggle')) {
  el.addEventListener('click', Lightbox.initialize)
}
```

The styles are an own file, they only use the variables of Bootstrap and have the look of the theme (light and dark):
```js
import '@w8tcha/bs5-lightbox/css'
```

### Options

The caption is `data-caption` (or `data-footer`), without it the `title` (or `data-title`) of the link. A `title` that is a file name is shown in the toolbar and used for the download.

`Lightbox.defaults` has the options of all lightboxes of the page, e.g. the translated labels and the icons (html, never the text of a visitor):

```js
Lightbox.defaults = {
  labels: { close: 'Schließen', item: 'Bild {0} von {1}' },
  icons: { close: '<i class="fa fa-xmark"></i>' }
}
```

| Option | Default | Description |
| --- | --- | --- |
| `gallery` | `""` | The name of the gallery (`data-gallery`) or an array of addresses |
| `size` | `"fullscreen"` | The size of the dialog (`sm`, `lg`, `xl`, `fullscreen`), also `data-size` |
| `constrain` | `true` | Images are not shown larger than they are |
| `thumbnails` | `true` | Shows the previews of the gallery |
| `labels` | English | `title`, `close`, `previous`, `next`, `zoom`, `original`, `download`, `item`, `error` |
| `icons` | svg | `close`, `previous`, `next`, `zoom`, `original`, `download`, `error` |

The options of the Bootstrap modal and carousel can be used too.

## Contributing
Lightbox for Bootstrap 5 is written in TypeScript.
Modify `src/bs5-lightbox.ts` and `src/bs5-lightbox.css`, run `npm test` (or `npm run coverage`) and `npm run build` and create a pull request.

You can help make this project even better and keep it up to date by making a small contribution! [Fund this project](https://github.com/sponsors/trvswgnr).

## Copyright and license

Code released under [the MIT license](https://github.com/trvswgnr/bs5-lightbox/blob/main/LICENSE).
