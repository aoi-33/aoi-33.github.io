/*!
 * projects.js — compact rendering for the Research Projects sub-block inside About.
 * Single source of truth for how a project from data/projects.json looks.
 * Loaded by index.html (live site) and admin.html (preview).
 * Reuses window.Activity helpers (escapeHtml / safeUrl / safeImageUrl / sortByDateDesc).
 *
 * Project schema (data/projects.json — array; newest-first by optional date,
 * preserving file order for undated items):
 *   {
 *     "icon":       "assets/img/projects/ior.svg", // optional — local assets/img/ path or http(s) URL
 *     "program":    "JST CREST",                   // optional — funding program / sponsor
 *     "date":       "YYYY-MM-DD",                  // optional — used only for ordering
 *     "name_ja":    "プロジェクト名（日本語）",       // required
 *     "name_en":    "Project Name (English)",      // optional (falls back to name_ja)
 *     "url":        "https://…",                   // optional — project top page
 *     "member_url": "https://…"                    // optional — member list page
 *   }
 */
(function (global) {
    'use strict';

    const A = global.Activity;
    const esc = A.escapeHtml;
    const safeUrl = A.safeUrl;
    const safeImageUrl = A.safeImageUrl;

    function linkButton(url, iconClass, labelJa, labelEn) {
        const safe = safeUrl(url);
        if (!url || safe === '#') return '';
        return `<a class="project-link" href="${esc(safe)}" target="_blank" rel="noopener"><i class="${iconClass}" aria-hidden="true"></i><span data-en="${esc(labelEn)}" data-ja="${esc(labelJa)}">${esc(labelJa)}</span></a>`;
    }

    function renderIcon(icon) {
        const src = safeImageUrl(icon);
        if (src) {
            return `<span class="project-icon"><img src="${esc(src)}" alt="" width="40" height="40" loading="lazy" decoding="async" /></span>`;
        }
        return '<span class="project-icon project-icon-fallback" aria-hidden="true"><i class="fas fa-diagram-project"></i></span>';
    }

    function render(projects, el) {
        el = el || document.getElementById('projects-list');
        if (!el) return;
        const list = Array.isArray(projects) ? A.sortByDateDesc(projects) : [];
        el.innerHTML = list.map(p => {
            const nameJa = p.name_ja || p.name_en || '';
            const nameEn = p.name_en || p.name_ja || '';
            const primary = (p.url && safeUrl(p.url) !== '#') ? safeUrl(p.url)
                          : ((p.member_url && safeUrl(p.member_url) !== '#') ? safeUrl(p.member_url) : '');
            const titleHtml = primary
                ? `<a href="${esc(primary)}" target="_blank" rel="noopener" data-en="${esc(esc(nameEn))}" data-ja="${esc(esc(nameJa))}">${esc(nameJa)}</a>`
                : `<span data-en="${esc(esc(nameEn))}" data-ja="${esc(esc(nameJa))}">${esc(nameJa)}</span>`;
            const program = p.program
                ? `<span class="project-program">${esc(p.program)}</span>`
                : '';
            const topLink = linkButton(p.url, 'fas fa-arrow-up-right-from-square', 'プロジェクト', 'Project');
            const memberLink = linkButton(p.member_url, 'fas fa-users', 'メンバー', 'Members');
            const links = (topLink || memberLink)
                ? `<div class="project-links">${topLink}${memberLink}</div>`
                : '';
            const meta = (program || links)
                ? `<div class="project-meta">${program}${links}</div>`
                : '';
            return `
                <article class="project-card">
                    ${renderIcon(p.icon)}
                    <div class="project-body">
                        <h4 class="project-name">${titleHtml}</h4>
                        ${meta}
                    </div>
                </article>
            `;
        }).join('');
    }

    global.Projects = { render };
})(window);
