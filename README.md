# Dostex website, front end

The public page of [thedostex.com](https://thedostex.com), a software house. Developed by [Dostex](https://thedostex.com) and [Usama Bin Zulfiqar](https://github.com/usamabinzulfiqar-dev).

- **Opening film:** [site/assets/film/film.js](site/assets/film/film.js) models a 1990s desk and a city made of code in three.js, and moves the camera with the scroll. Visitors without WebGL, or who prefer less motion, get a still picture.
- **Page:** hand-written HTML, CSS and JavaScript, with no framework: [index.html](site/index.html), [site.css](site/site.css), [site.js](site/site.js).

The server, its API, the staff areas and their tests are private and are not in this repository. The contact form here does not send anything.

## Run

```bash
python3 -m http.server -d site 8000   # then open http://localhost:8000
```

## Rights

© 2026 Usama Bin Zulfiqar. All rights reserved. The code is here to be read; ask before using it. three.js (MIT), [Pixelarticons](site/assets/pixelarticons-LICENSE.txt) (MIT) and the fonts ([OFL](site/assets/fonts/OFL.txt)) belong to their makers.
