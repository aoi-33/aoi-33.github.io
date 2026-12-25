/*!
 * works.js — rendering for the Works & Tools card grid.
 * Single source of truth for how a work from data/works.json looks.
 * Loaded by index.html (live site) and admin.html (preview).
 * Reuses window.Activity helpers (escapeHtml / safeUrl / safeImageUrl / sortByDateDesc)
 * and the shared photo gallery dialog (.entry-gallery-button).
 *
 * Work schema (data/works.json — array; newest-first by optional date):
 *   {
 *     "name":   "Work name",                        // required
 *     "desc":   "Short description",                // optional (single language)
 *     "image":  "assets/img/works/example.webp",    // optional — single 16:9 thumbnail
 *     "images": [{ "src", "caption_ja", "caption_en" }], // optional — multi-image crossfade & gallery
 *     "url":    "https://…",                        // optional — "Demo" link / live site
 *     "repo":   "https://github.com/…",             // optional — "Code" link
 *     "ref":    "https://…",                        // optional — "Reference" link
 *     "tags":   "React, Go, Azure",                 // optional — comma-separated
 *     "date":   "YYYY-MM-DD"                        // optional — used only for ordering
 *   }
 */
(function (global) {
    'use strict';

    const A = global.Activity;
    const esc = A.escapeHtml;
    const safeUrl = A.safeUrl;
    const safeImageUrl = A.safeImageUrl;
    const SLIDE_INTERVAL_MS = 4500;
    const timers = new WeakMap();

    function tagList(tags) {
        if (Array.isArray(tags)) return tags;
        if (typeof tags === 'string') return tags.split(',').map(t => t.trim()).filter(Boolean);
        return [];
    }

    function normalizeImages(w) {
        if (Array.isArray(w.images)) {
            const valid = w.images
                .filter(img => img && safeImageUrl(img.src))
                .map(img => {
                    const item = {
                        src: safeImageUrl(img.src),
                        caption_ja: img.caption_ja || img.caption_en || w.desc || w.name || '',
                        caption_en: img.caption_en || img.caption_ja || w.desc || w.name || '',
                    };
                    const video = img.video ? safeImageUrl(img.video) : '';
                    if (video) item.video = video;
                    return item;
                });
            if (valid.length) return valid;
        }
        const single = safeImageUrl(w.image);
        if (single) {
            const cap = w.desc || w.name || '';
            return [{ src: single, caption_ja: cap, caption_en: cap }];
        }
        return [];
    }

    function linkButton(url, iconClass, label) {
        const safe = safeUrl(url);
        if (!url || safe === '#') return '';
        return `<a class="work-link" href="${esc(safe)}" target="_blank" rel="noopener"><i class="${iconClass}" aria-hidden="true"></i> ${esc(label)}</a>`;
    }

    function galleryAttrs(w, images) {
        return `data-gallery="${esc(JSON.stringify(images))}" data-gallery-title-ja="${esc(w.name || '')}" data-gallery-title-en="${esc(w.name || '')}" aria-haspopup="dialog"`;
    }

    function renderThumb(w, images, demoUrl) {
        if (!images.length) return '';
        const isMulti = images.length > 1;
        const inner = isMulti
            ? images.map((img, idx) =>
                `<img class="work-thumb-slide${idx === 0 ? ' is-active' : ''}" src="${esc(img.src)}" alt="${esc(img.caption_ja || w.name || '')}" loading="lazy" decoding="async" />`
            ).join('')
            + `<span class="work-thumb-dots" aria-hidden="true">${images.map((_, idx) =>
                `<span class="work-thumb-dot${idx === 0 ? ' is-active' : ''}"></span>`
            ).join('')}</span>`
            : `<img src="${esc(images[0].src)}" alt="${esc(w.name || '')}" loading="lazy" decoding="async" />`;

        if (demoUrl && !isMulti) {
            return `<a class="work-thumb" href="${esc(demoUrl)}" target="_blank" rel="noopener" tabindex="-1" aria-hidden="true">${inner}</a>`;
        }
        const label = isMulti
            ? `${w.name || ''} の写真を見る（${images.length}枚）`
            : `${w.name || ''} の写真を拡大表示`;
        return `<button type="button" class="work-thumb entry-gallery-button${isMulti ? ' work-thumb-multi' : ''}" ${galleryAttrs(w, images)} aria-label="${esc(label)}">${inner}</button>`;
    }

    function startSlideshows(el) {
        const prev = timers.get(el);
        if (prev) {
            clearInterval(prev);
            timers.delete(el);
        }
        const multiThumbs = Array.from(el.querySelectorAll('.work-thumb-multi'));
        if (!multiThumbs.length) return;
        const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (reduced) return;

        const id = setInterval(() => {
            if (document.hidden) return;
            for (const thumb of multiThumbs) {
                const card = thumb.closest('.work-card');
                if (card && (card.matches(':hover') || card.matches(':focus-within'))) continue;
                const slides = thumb.querySelectorAll('.work-thumb-slide');
                const dots = thumb.querySelectorAll('.work-thumb-dot');
                if (slides.length < 2) continue;
                let cur = 0;
                slides.forEach((s, i) => { if (s.classList.contains('is-active')) cur = i; });
                const next = (cur + 1) % slides.length;
                slides.forEach((s, i) => {
                    s.classList.remove('is-prev');
                    if (i !== cur) s.classList.remove('is-active');
                });
                // Hold the outgoing slide at opacity 1 underneath so the incoming slide
                // dissolves over it with zero background dip.
                slides[cur].classList.remove('is-active');
                slides[cur].classList.add('is-prev');
                void slides[next].offsetWidth;
                slides[next].classList.add('is-active');
                if (dots[cur]) dots[cur].classList.remove('is-active');
                if (dots[next]) dots[next].classList.add('is-active');
            }
        }, SLIDE_INTERVAL_MS);
        timers.set(el, id);
    }

    function render(works, el) {
        el = el || document.getElementById('works-list');
        if (!el) return;
        el.innerHTML = A.sortByDateDesc(works).map(w => {
            const name = esc(w.name || '');
            const demoUrl = (w.url && safeUrl(w.url) !== '#') ? safeUrl(w.url) : '';
            const repoUrl = (w.repo && safeUrl(w.repo) !== '#') ? safeUrl(w.repo) : '';
            const refUrl = (w.ref && safeUrl(w.ref) !== '#') ? safeUrl(w.ref) : '';
            const images = normalizeImages(w);
            const primary = demoUrl || repoUrl || refUrl;
            const title = primary
                ? `<a href="${esc(primary)}" target="_blank" rel="noopener">${name}</a>`
                : name;
            const thumb = renderThumb(w, images, demoUrl);
            const tags = tagList(w.tags).map(t => `<span class="work-tag">${esc(t)}</span>`).join('');
            const demo = linkButton(w.url, 'fas fa-arrow-up-right-from-square', 'Demo');
            const hasVideo = images.some(img => img.video);
            const photoIcon = hasVideo ? 'fas fa-photo-film' : (images.length > 1 ? 'fas fa-images' : 'fas fa-image');
            const photoLabel = hasVideo
                ? (images.length > 1 ? 'Photo & Video' : 'Video')
                : (images.length > 1 ? `Photos (${images.length})` : 'Photo');
            const photo = (images.length && (!demoUrl || images.length > 1))
                ? `<button type="button" class="work-link work-link-button entry-gallery-button" ${galleryAttrs(w, images)}><i class="${photoIcon}" aria-hidden="true"></i> ${esc(photoLabel)}</button>`
                : '';
            const repo = linkButton(w.repo, 'fab fa-github', 'Code');
            const ref = linkButton(w.ref, 'fas fa-arrow-up-right-from-square', 'Reference');
            const linksHtml = demo + photo + repo + ref;
            return `
                <div class="col-12 col-sm-6 col-lg-4">
                    <article class="work-card">
                        ${thumb}
                        <div class="work-body">
                            <h3 class="work-name">${title}</h3>
                            ${w.desc ? `<p class="work-desc">${esc(w.desc)}</p>` : ''}
                            ${tags ? `<div class="work-tags">${tags}</div>` : ''}
                            ${linksHtml ? `<div class="work-links">${linksHtml}</div>` : ''}
                        </div>
                    </article>
                </div>
            `;
        }).join('');
        startSlideshows(el);
    }

    global.Works = { render };
})(window);
