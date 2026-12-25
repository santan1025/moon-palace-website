# Moon Palace website

3D website for Moon Palace Family Restaurant & Bar, Airoli, Navi Mumbai. Guests can walk in, choose a table, order from the menu card and send the booking on WhatsApp.

- `moon-palace/` is the finished website. Open `index.html`, or upload this folder to any web host.
- `src/` is the source. Change files here, not in `moon-palace/`.
- `src/menu.txt` holds every dish and price.

## Rebuild after a change

```
npm install
node build.mjs
```

`node build.mjs --img` remakes the images and needs the original photos in `src-img/`, which are not in this repository.

`test.mjs`, `test2.mjs` and `perf.mjs` are checks that run in Microsoft Edge.
