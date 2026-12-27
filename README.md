# Heritage Live

Heritage Live is an independent Fire TV project for watching [Heritage Church Tulsa](https://www.heritagechurchtulsa.com/) services and recorded sermons. This repository contains the website and an interactive browser preview. The Android project and installation files are kept separately.

## Try the preview

Select **Try TV preview**. Tap the screen, use the on-screen remote, or move with the arrow keys and press Enter. Backspace goes back, Home returns to the first screen, M opens the menu, and Escape closes the preview.

The preview uses a fixed selection of four sermons. Playback opens on the church's [live page](https://www.heritagechurchtulsa.com/media/live) or the selected recording's page. The website does not host video, poll for live status, or collect viewing data.

## Run locally

From the repository root, run the following command and visit [localhost:8000](http://localhost:8000/).

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

No build step or package installation is needed. For GitHub Pages, choose **Deploy from a branch**, **main** and **/(root)** in the repository's Pages settings.

## Maintain the site

- Update the sample list in `preview.js` using the [sermon archive](https://www.heritagechurchtulsa.com/sermon-archive).
- If service times change, update the visible times in `index.html` and `preview.js`, then update `schedule.js` and its tests. Calendar files use Tulsa time and contain a single upcoming service.
- Run `node --test tests/schedule.test.mjs` with Node.js 22.12 or newer to check the calendar calculations, including daylight saving changes.

The church wordmark, seal and sanctuary background come from the HeritageLive project. The living room is an illustrative mockup. Cormorant Garamond and DM Sans are self-hosted with their licenses under `assets/fonts/`.
