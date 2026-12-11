/* TP3D, "Quay về": the way back to tp3d.vn from Tân Phong's 3D sites.
 *
 * The hall's doors, the header and the WebGL Lab open those sites in the
 * same tab (lib/away-passage.ts, the hall's door scene). Back then took the
 * browser's own back button. Owner request, 2026-12-07: each site carries
 * its own "Quay về" (Back) to the page the visitor came from on tp3d.vn.
 * Each site's page loads this one file, and keeps a copy of it for when
 * tp3d.vn does not answer (its firewall, an ad blocker: 2026-12-11), so a
 * change here is the sites' at once and the button never depends on it:
 *
 *   <script src="https://www.tp3d.vn/embed/tp3d-back.js" async
 *     onerror="document.head.append(Object.assign(
 *       document.createElement('script'), { src: '/tp3d-back.js' }))"></script>
 *
 * It asks for nothing else: the mark is in it.
 *
 * The button always shows, wherever the visitor came from (owner request,
 * 2026-12-11; until then only to one who came from tp3d.vn). A press takes
 * a visitor who came from tp3d.vn (the referrer, then remembered for the
 * tab) back through the tab's history to that page: the browser gives it
 * back as it was left (the back/forward cache), or the page itself finds
 * the visitor's place again (components/home/intro/home-place.ts), so the
 * hall stands at the door the visitor went through. Anyone else (the site's own address, a
 * new tab, a way back broken by other sites) follows the link to tp3d.vn
 * itself. Only a page inside a frame goes without: the frame's page has its
 * own way back.
 *
 * It stands at the top in the middle (owner request, 2026-12-11: in a
 * corner it met the sites' own names and controls). It draws inside its own
 * shadow root, so neither the site's styles reach it nor its own reach the
 * site. A site may move it from its own stylesheet:
 *   tp3d-back { top: 88px; }
 * Options on that tag:
 *   data-position  top (default) | top-left | top-right | bottom-left |
 *                  bottom-right
 *   data-lang      vi | en (default: the page's own language)
 * scripts/check-tp3d-back.mjs holds it to this. */
(() => {
  'use strict';
  const HOME = 'https://www.tp3d.vn/';
  const FROM = /^https:\/\/(?:www\.)?tp3d\.vn(?:[/?#]|$)/;
  const KEY = 'tp3d-back';
  const TAG = 'tp3d-back';
  // How long (ms) a step back through history may take to begin before the
  // link is followed instead. Once begun it is never cut short: a phone on
  // a slow line takes longer than this to open the page it goes back to.
  const GIVE_UP = 4000;

  // The page's own tag, the options on it; the site's copy runs from another.
  const script = document.querySelector('script[src*="tp3d-back.js"]');
  if (window.self !== window.top) return;
  if (document.querySelector(TAG)) return;

  const nav = window.navigation;
  const fromTp3d = FROM.test(document.referrer);
  // Where the visitor arrived from tp3d.vn: that history entry's key, so a
  // later page of the same site can count its way back to it.
  let arrival = null;
  try {
    if (fromTp3d)
      sessionStorage.setItem(
        KEY,
        nav && nav.currentEntry ? nav.currentEntry.key : 'here',
      );
    arrival = sessionStorage.getItem(KEY);
  } catch {
    // Storage refused (private modes): this page's referrer still counts.
  }

  /** How many steps back the tp3d.vn page is, or 0 if it cannot be known. */
  function stepsBack() {
    if (!nav || !nav.currentEntry) return fromTp3d ? 1 : 0;
    const entries = nav.entries();
    const here = nav.currentEntry.index;
    // This page came straight from tp3d.vn, and every entry before it on this
    // site is this same page (its own pushState).
    if (fromTp3d && entries.slice(0, here + 1).every((e) => e.sameDocument))
      return here + 1;
    const first = entries.findIndex((e) => e.key === arrival);
    return first >= 0 && first <= here ? here - first + 1 : 0;
  }

  const lang = (
    (script && script.dataset.lang) ||
    document.documentElement.lang ||
    'vi'
  )
    .toLowerCase()
    .startsWith('vi')
    ? 'vi'
    : 'en';
  const words =
    lang === 'vi'
      ? { label: 'Quay về', name: 'Quay về TP3D' }
      : { label: 'Back', name: 'Back to TP3D' };
  // public/images/logo/tan-phong-mark-66.webp, as it is.
  const MARK =
    'data:image/webp;base64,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';

  const host = document.createElement(TAG);
  const position = script && script.dataset.position;
  if (position) host.setAttribute('data-position', position);
  const root = host.attachShadow({ mode: 'open' });
  root.innerHTML = `<style>
:host {
  all: initial;
  position: fixed;
  z-index: 2147483000;
  top: max(16px, env(safe-area-inset-top));
  left: 50%;
  translate: -50% 0;
  display: block;
  opacity: 0;
  animation: tp3d-back-in 400ms ease 200ms forwards;
}
:host([data-position$='left']) {
  left: max(16px, env(safe-area-inset-left));
  translate: none;
}
:host([data-position$='right']) {
  left: auto;
  right: max(16px, env(safe-area-inset-right));
  translate: none;
}
:host([data-position^='bottom']) {
  top: auto;
  bottom: max(16px, env(safe-area-inset-bottom));
}
@keyframes tp3d-back-in {
  to {
    opacity: 1;
  }
}
a {
  box-sizing: border-box;
  display: flex;
  align-items: center;
  gap: 8px;
  height: 42px;
  padding: 0 16px 0 12px;
  border: 1px solid rgb(239 233 226 / 0.18);
  border-radius: 999px;
  background: rgb(20 17 15 / 0.9);
  box-shadow:
    0 10px 28px rgb(0 0 0 / 0.28),
    inset 0 1px 0 rgb(255 255 255 / 0.1);
  color: #efe9e2;
  font: 500 13px/1 'Be Vietnam Pro', system-ui, -apple-system, 'Segoe UI',
    Roboto, 'Helvetica Neue', Arial, sans-serif;
  letter-spacing: 0.01em;
  text-decoration: none;
  white-space: nowrap;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  transition:
    background-color 200ms ease,
    border-color 200ms ease,
    scale 150ms ease;
}
@supports ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
  a {
    background: rgb(20 17 15 / 0.68);
    -webkit-backdrop-filter: blur(14px) saturate(1.3);
    backdrop-filter: blur(14px) saturate(1.3);
  }
}
a:hover {
  background: rgb(40 34 30 / 0.84);
  border-color: rgb(239 233 226 / 0.32);
}
a:active {
  scale: 0.97;
}
a:focus-visible {
  outline: 2px solid #d9a27a;
  outline-offset: 2px;
}
svg {
  flex: none;
  width: 18px;
  height: 18px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.6;
  stroke-linecap: round;
  stroke-linejoin: round;
}
img {
  flex: none;
  width: 22px;
  height: 22px;
  margin-left: 2px;
  object-fit: contain;
}
@media (max-width: 480px), (pointer: coarse) {
  :host {
    top: max(12px, env(safe-area-inset-top));
  }
  :host([data-position$='left']) {
    left: max(12px, env(safe-area-inset-left));
  }
  :host([data-position$='right']) {
    right: max(12px, env(safe-area-inset-right));
  }
  :host([data-position^='bottom']) {
    bottom: max(12px, env(safe-area-inset-bottom));
  }
  a {
    height: 44px;
  }
}
@media (prefers-reduced-motion: reduce) {
  :host {
    animation: none;
    opacity: 1;
  }
  a {
    transition: none;
  }
}
@media (prefers-reduced-transparency: reduce) {
  a {
    background: #14110f;
    -webkit-backdrop-filter: none;
    backdrop-filter: none;
  }
}
@media (forced-colors: active) {
  a {
    border-color: LinkText;
    background: Canvas;
    color: LinkText;
  }
}
@media print {
  :host {
    display: none;
  }
}
</style><a part="link"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg><span></span><img alt="" width="22" height="22" decoding="async"></a>`;
  const link = root.querySelector('a');
  link.href = HOME;
  link.setAttribute('aria-label', words.name);
  link.title = words.name;
  root.querySelector('span').textContent = words.label;
  root.querySelector('img').src = MARK;

  // Once in, it stays: a site that lifts it into its own dialog, so that it
  // shows and can be pressed there too, does not set it fading in again.
  host.addEventListener('animationend', () => {
    host.style.animation = 'none';
    host.style.opacity = '1';
  });

  // A press on the button is not the scene's: the site's own drag, wheel and
  // key handlers do not see it.
  for (const type of [
    'pointerdown',
    'mousedown',
    'touchstart',
    'wheel',
    'contextmenu',
    'dblclick',
  ])
    host.addEventListener(type, (event) => event.stopPropagation(), {
      passive: true,
    });
  host.addEventListener('keydown', (event) => {
    if (event.key !== 'Tab' && event.key !== 'Escape') event.stopPropagation();
  });

  let leaving = 0;
  // The browser has set out for the page before the site's.
  let begun = false;
  const setOut = () => {
    begun = true;
  };
  link.addEventListener('click', (event) => {
    // A new tab or window is the browser's.
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    )
      return;
    event.preventDefault();
    if (leaving) return;
    const steps = stepsBack();
    if (!steps || window.history.length <= steps) {
      window.location.assign(HOME);
      return;
    }
    // The page the visitor left on tp3d.vn, as they left it. If the tab does
    // not set out for it in time, the link is followed instead.
    begun = false;
    leaving = window.setTimeout(() => {
      leaving = 0;
      if (!begun) window.location.assign(HOME);
    }, GIVE_UP);
    window.addEventListener('beforeunload', setOut, { once: true });
    window.history.go(-steps);
  });
  // A browser that cannot count the site's own steps (no Navigation API)
  // may have taken one of those: on, until it is out of the site.
  window.addEventListener('popstate', () => {
    if (leaving && !begun) window.history.go(-1);
  });
  // Left (or kept for coming back forward): no fallback then.
  window.addEventListener('pagehide', () => {
    window.clearTimeout(leaving);
    leaving = 0;
  });

  const mount = () => document.body.appendChild(host);
  if (document.body) mount();
  else document.addEventListener('DOMContentLoaded', mount, { once: true });
})();
