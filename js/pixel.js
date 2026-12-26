/*!
 * pixel.js — hidden pixel mode.
 * Clicking the masthead photo CLICKS_TO_TOGGLE times in a row swaps it for the
 * pixel-art version and turns the page 8-bit (html.is-pixel). Repeat to go back.
 * Nothing extra is downloaded until the first click, and a reload resets it.
 */
(() => {
    'use strict';

    const CLICKS_TO_TOGGLE = 5;
    const MAX_CLICK_GAP_MS = 600;
    const FRAME_MS = 70;
    const MOSAIC_OUT = [80, 40, 20, 10];
    const MOSAIC_IN = [10, 20, 40, 80];
    const FONT_URL = 'https://fonts.googleapis.com/css2?family=DotGothic16&display=swap';
    const PIXEL_SRC = 'assets/img/aoi-pixel.webp';

    const root = document.documentElement;
    const frame = document.querySelector('.masthead-photo');
    const photo = frame && frame.querySelector('img');
    if (!photo) return;

    const photoSrc = photo.getAttribute('src');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

    let clicks = 0;
    let lastClick = 0;
    let busy = false;
    let pixelImage = null;

    // Starts on the first click, so the swap is ready by the last one.
    function preload() {
        if (pixelImage) return;
        const font = document.createElement('link');
        font.rel = 'stylesheet';
        font.href = FONT_URL;
        document.head.append(font);
        pixelImage = new Image();
        pixelImage.src = PIXEL_SRC;
    }

    // Covers the photo with a coarser or finer copy of `image`, cropped like object-fit: cover / top.
    async function playMosaic(canvas, image, columns) {
        const ctx = canvas.getContext('2d');
        for (const cols of columns) {
            const box = photo.getBoundingClientRect();
            const rows = Math.max(1, Math.round(cols * box.height / box.width));
            const side = image.naturalWidth;
            canvas.width = cols;
            canvas.height = rows;
            ctx.drawImage(image, 0, 0, side, side * rows / cols, 0, 0, cols, rows);
            await wait(FRAME_MS);
        }
    }

    function applyMode(pixel) {
        root.classList.toggle('is-pixel', pixel);
        photo.src = pixel ? PIXEL_SRC : photoSrc;
        return photo.decode();
    }

    async function toggle() {
        const pixel = !root.classList.contains('is-pixel');
        busy = true;
        const canvas = document.createElement('canvas');
        try {
            await pixelImage.decode();
            if (reducedMotion.matches) {
                await applyMode(pixel);
                return;
            }
            frame.append(canvas);
            await playMosaic(canvas, photo, MOSAIC_OUT);
            await applyMode(pixel);
            await playMosaic(canvas, photo, MOSAIC_IN);
        } catch (error) {
            // Image unavailable (e.g. offline): keep the normal page and allow another try.
            console.warn('Pixel mode could not load', error);
            pixelImage = null;
            root.classList.remove('is-pixel');
            photo.src = photoSrc;
        } finally {
            canvas.remove();
            busy = false;
        }
    }

    photo.addEventListener('click', event => {
        if (busy) return;
        preload();
        clicks = event.timeStamp - lastClick <= MAX_CLICK_GAP_MS ? clicks + 1 : 1;
        lastClick = event.timeStamp;

        frame.classList.remove('is-hit');
        void frame.offsetWidth; // restart the hit animation
        frame.classList.add('is-hit');

        if (clicks < CLICKS_TO_TOGGLE) return;
        clicks = 0;
        toggle();
    });
})();
